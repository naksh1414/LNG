import { randomUUID } from 'node:crypto'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getDb } from '@/lib/db/mongo'
import { isCrossOrigin } from '@/lib/request'
import { putObject, r2Config } from '@/lib/uploads/r2'

// TEMPORARY: one-off copy of Vercel Blob covers and logos to R2. Delete this route once it reports remaining: 0.
// POST = dry run (lists what would move). POST ?apply=1 = copy up to BATCH images and rewrite their URLs; repeat until remaining is 0.
// Only URLs on the Vercel Blob host are fetched, so this cannot be pointed at another server. Old Blob files are not deleted.
const BLOB = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//
const TYPE_EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const TARGETS = [['books', 'coverUrl'], ['series', 'logoUrl']] as const
const BATCH = 10

export async function POST(request: Request): Promise<Response> {
  const auth = await requireAdmin(request, 'users', 'write')
  if (auth instanceof Response) return auth
  if (isCrossOrigin(request)) return Response.json({ error: 'Cross-origin request refused.' }, { status: 403 })
  const cfg = r2Config()
  if (!cfg) return Response.json({ error: 'R2_* settings are missing on the server.' }, { status: 503 })
  const apply = new URL(request.url).searchParams.get('apply') === '1'

  const db = await getDb()
  const pending: { coll: string; field: string; id: unknown; from: string }[] = []
  for (const [coll, field] of TARGETS) {
    for (const d of await db.collection(coll).find({ [field]: { $regex: BLOB } }).toArray()) {
      pending.push({ coll, field, id: d._id, from: d[field] as string })
    }
  }
  if (!apply) return Response.json({ dryRun: true, remaining: pending.length, urls: pending.map((p) => p.from) })

  const migrated: { from: string; to: string }[] = []
  const failed: { from: string; reason: string }[] = []
  for (const p of pending.slice(0, BATCH)) {
    try {
      const res = await fetch(p.from)
      if (!res.ok) throw new Error(`fetch ${res.status}`)
      const type = (res.headers.get('content-type') ?? '').split(';')[0]
      const ext = TYPE_EXT[type]
      if (!ext) throw new Error(`unsupported type ${type}`)
      const to = await putObject(cfg, `covers/${randomUUID()}.${ext}`, new Uint8Array(await res.arrayBuffer()), type)
      await db.collection(p.coll).updateOne({ _id: p.id as never }, { $set: { [p.field]: to } })
      migrated.push({ from: p.from, to })
    } catch (e) {
      failed.push({ from: p.from, reason: e instanceof Error ? e.message : 'unknown error' })
    }
  }
  return Response.json({ migrated, failed, remaining: pending.length - migrated.length })
}
