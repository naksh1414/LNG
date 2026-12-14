import { describe, expect, it, vi } from 'vitest'

describe('next.config CSP', () => {
  it('allows the R2 media host for images and has no unexpanded template text', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    const config = (await import('./next.config.mjs')).default
    const csp = (await config.headers!()).flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy')!.value
    expect(csp).toContain('img-src \'self\' data: blob: https://media.learnngrow.co.in')
    expect(csp).not.toContain('${')
  })
})
