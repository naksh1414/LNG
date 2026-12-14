// Usage: pnpm tsx scripts/import-flipbooks.ts <econtent_td.sql> <express-book-upload dir>
// Unzips each flipbook into $UPLOAD_DIR/flipbooks/<id> and writes lib/flipbooks/manifest.json (id + title).
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { UPLOAD_DIR } from '../lib/uploads/dir'

const [sqlPath, zipDir] = process.argv.slice(2)
if (!sqlPath || !zipDir) throw new Error('usage: import-flipbooks.ts <sql> <zip dir>')

const sql = readFileSync(sqlPath, 'utf8')
const insert = sql.split('\n').find((l) => l.startsWith('INSERT INTO `qr`'))
if (!insert) throw new Error('no qr INSERT found')

// Rows look like (225,'TOKEN','Title','qr.png','11','','https://.../123.zip',...). The title is the 3rd field.
const rows = [...insert.matchAll(/\(\d+,'([^']*)','((?:[^'\\]|\\.|'')*)'.*?express-book-upload\/(\d+)\.zip/g)]
// The printed QR on each book encodes the 6-character token; several tokens can share one zip.
const seen = new Map<string, { title: string; tokens: string[] }>()
for (const [, token, title, id] of rows) {
  const e = seen.get(id) ?? { title: title.replace(/\\'|''/g, "'").replace(/\s+/g, ' ').trim(), tokens: [] }
  e.tokens.push(token)
  seen.set(id, e)
}

const out = path.join(UPLOAD_DIR(), 'flipbooks')
mkdirSync(out, { recursive: true })
const manifest: { id: string; title: string; tokens: string[] }[] = []
for (const [id, { title, tokens }] of seen) {
  const zip = path.join(zipDir, `${id}.zip`)
  // Some uploads are 0-byte or corrupt: skip them rather than list a book that cannot open.
  if (!existsSync(zip) || statSync(zip).size === 0) continue
  const dest = path.join(out, id)
  try {
    if (!existsSync(path.join(dest, 'index.html'))) execFileSync('unzip', ['-q', '-o', zip, '-d', dest])
    manifest.push({ id, title, tokens })
  } catch {
    console.warn(`skip ${id} (${title}): unzip failed`)
  }
}
manifest.sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }))
mkdirSync('lib/flipbooks', { recursive: true })
writeFileSync('lib/flipbooks/manifest.json', JSON.stringify(manifest, null, 2) + '\n')
console.log(`${manifest.length} flipbooks of ${seen.size} listed -> ${out}`)
