import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { UPLOAD_DIR } from '@/lib/uploads/dir'

const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', xml: 'application/xml', json: 'application/json',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml',
  mp3: 'audio/mpeg', ogg: 'audio/ogg', mp4: 'video/mp4', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', ico: 'image/x-icon',
}

// Serves unzipped flipbooks (see scripts/import-flipbooks.ts) from $UPLOAD_DIR/flipbooks; unknown types and paths outside that folder are 404.
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }): Promise<Response> {
  const { path: parts } = await params
  const root = path.join(UPLOAD_DIR(), 'flipbooks')
  const file = path.join(root, ...parts)
  const type = TYPES[file.split('.').pop()?.toLowerCase() ?? '']
  if (!type || !file.startsWith(root + path.sep)) return new Response('Not found', { status: 404 })
  try {
    return new Response(await readFile(file), {
      headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' },
    })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}
