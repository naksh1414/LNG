// Uploaded covers are served from R2 (R2_PUBLIC_URL); the old Vercel Blob host stays allowed until stored cover URLs are migrated.
// Defaults to the production media domain so the build does not depend on R2_PUBLIC_URL being set.
const r2Host = new URL(process.env.R2_PUBLIC_URL || 'https://media.learnngrow.co.in').hostname
const isProd = process.env.NODE_ENV === 'production'

// Inline scripts and styles are needed by Next itself (no nonce set up), so those stay 'unsafe-inline'.
// Everything else is locked to this site plus the image host used for uploaded covers.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com ${r2Host ? `https://${r2Host}` : ''}",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Flipbooks may be hosted on another origin (FLIPBOOK_BASE_URL); the page frames them.
  `frame-src 'self' ${process.env.FLIPBOOK_BASE_URL ? new URL(process.env.FLIPBOOK_BASE_URL).origin : ''}`,
].join('; ')

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Lets a phone on the LAN or a trycloudflare.com tunnel use the dev server (hot reload and scripts are blocked from other origins otherwise).
  allowedDevOrigins: ['*.trycloudflare.com', '192.168.*.*'],
  output: 'standalone',
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          // The dev server needs eval and websockets for hot reload, so the policy is production only.
          ...(isProd ? [{ key: 'Content-Security-Policy', value: csp }] : []),
        ],
      },
      // Flipbooks are framed by /read/[id]. Their old FlipBuilder scripts need inline code and eval, so they get a looser policy, same-origin only.
      {
        source: '/flipbooks/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          ...(isProd
            ? [{ key: 'Content-Security-Policy', value: "default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob:; frame-ancestors 'self'" }]
            : []),
        ],
      },
      // Signed-in pages and their API must never be stored by a browser or shared cache.
      { source: '/admin/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
      { source: '/api/admin/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
    ]
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
      ...(r2Host ? [{ protocol: 'https', hostname: r2Host }] : []),
    ],
    // Few sizes: short srcset lists (smaller HTML) and fewer resized copies to build and cache.
    deviceSizes: [640, 828, 1200],
    imageSizes: [96, 192, 384],
    // Resized copies are kept for 31 days, so a visitor rarely waits for one to be made.
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
}

export default nextConfig
