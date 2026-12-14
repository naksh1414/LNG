import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { requireAdmin } from '@/lib/auth/require-admin'
import { isCrossOrigin } from '@/lib/request'
import { putObject, r2Config } from '@/lib/uploads/r2'
import { UPLOAD_DIR } from '@/lib/uploads/dir'
import { CONTENT_TYPE, MAX_COVER_BYTES, validateCover } from '@/lib/uploads/validate'

// shortcut: Vercel caps function request bodies at 4.5 MB, so covers above that fail on Vercel before this runs;
// switch to presigned R2 uploads from the browser if larger covers are needed.
export async function POST(request: Request): Promise<Response> {
  const auth = await requireAdmin(request, 'catalog', 'write')
  if (auth instanceof Response) return auth
  if (isCrossOrigin(request)) return Response.json({ error: 'Cross-origin request refused.' }, { status: 403 })

  const r2 = r2Config()
  // Without R2 settings, files go to the disk folder in UPLOAD_DIR (a mounted volume when self-hosting) or, in `next dev`, public/uploads.
  const local = !r2 && (process.env.NODE_ENV === 'development' || !!process.env.UPLOAD_DIR)
  if (!r2 && !local) {
    console.error('admin upload: R2 settings are not set')
    return Response.json(
      { error: 'Cover uploads are not set up: the R2_* settings are missing on the server.' },
      { status: 503 },
    )
  }

  // Refuse an oversized body before buffering it (multipart overhead allowed).
  if (Number(request.headers.get('content-length')) > MAX_COVER_BYTES + 64 * 1024) {
    return Response.json({ error: 'The image must be 5 MB or smaller.' }, { status: 413 })
  }

  let file: FormDataEntryValue | null
  try {
    file = (await request.formData()).get('file')
  } catch {
    return Response.json({ error: 'Invalid upload.' }, { status: 400 })
  }
  if (!(file instanceof File)) return Response.json({ error: 'Choose an image to upload.' }, { status: 400 })

  const bytes = new Uint8Array(await file.arrayBuffer())
  const result = validateCover({ type: file.type, size: file.size, name: file.name, bytes })
  if (!result.ok) return Response.json({ error: result.error }, { status: 400 })

  if (local) {
    const name = `${randomUUID()}.${result.ext}`
    await mkdir(UPLOAD_DIR(), { recursive: true })
    await writeFile(path.join(UPLOAD_DIR(), name), bytes)
    return Response.json({ url: `/uploads/${name}` })
  }

  try {
    // Server-chosen name: the client filename never reaches the storage path.
    const url = await putObject(r2!, `covers/${randomUUID()}.${result.ext}`, bytes, CONTENT_TYPE[result.ext])
    return Response.json({ url })
  } catch (err) {
    console.error('admin upload: R2 put failed:', err instanceof Error ? err.message : 'unknown error')
    return Response.json({ error: 'Could not store the image. Try again shortly.' }, { status: 502 })
  }
}
