// Copies every Vercel Blob image referenced by books.coverUrl and series.logoUrl into R2 and rewrites the URL.
// MONGODB_URI, MONGODB_DB and the R2_* variables must be exported in the shell (tsx does not load .env.local).
// Dry run by default; pass --apply to upload and update. Blob URLs are public, so no Blob token is needed.
// Re-runnable: documents already on R2 are skipped, and the old Blob files are left in place.
import { randomUUID } from 'node:crypto'
import { MongoClient } from 'mongodb'
import { putObject, r2Config } from '../lib/uploads/r2'

const BLOB = /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//
const TYPE_EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

async function main() {
  const apply = process.argv.includes('--apply')
  const cfg = r2Config()
  if (!cfg) throw new Error('R2_* variables are not set')
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not set')
  const client = await MongoClient.connect(uri)
  try {
    const db = client.db(process.env.MONGODB_DB ?? 'lng')
    for (const [coll, field] of [['books', 'coverUrl'], ['series', 'logoUrl']] as const) {
      const docs = await db.collection(coll).find({ [field]: { $regex: BLOB } }).toArray()
      console.log(`${coll}.${field}: ${docs.length} on Vercel Blob`)
      for (const d of docs) {
        const from = d[field] as string
        if (!apply) { console.log(`  would copy ${from}`); continue }
        const res = await fetch(from)
        if (!res.ok) { console.error(`  FAILED ${res.status} ${from}`); continue }
        const type = (res.headers.get('content-type') ?? '').split(';')[0]
        const ext = TYPE_EXT[type]
        if (!ext) { console.error(`  SKIPPED unsupported type ${type} ${from}`); continue }
        const url = await putObject(cfg, `covers/${randomUUID()}.${ext}`, new Uint8Array(await res.arrayBuffer()), type)
        await db.collection(coll).updateOne({ _id: d._id }, { $set: { [field]: url } })
        console.log(`  ${from} -> ${url}`)
      }
    }
  } finally {
    await client.close()
  }
}

main().catch((e) => { console.error(e); process.exit(1) })
