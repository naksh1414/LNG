// @vitest-environment node
import { MongoMemoryServer } from 'mongodb-memory-server'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { getDb } from '@/lib/db/mongo'
import { signInAs } from '@/tests/admin-session'
import { POST } from './route'

const put = vi.hoisted(() => vi.fn())
vi.mock('@/lib/uploads/r2', async (orig) => ({ ...(await orig<typeof import('@/lib/uploads/r2')>()), putObject: put }))

const BLOB_URL = 'https://abc.public.blob.vercel-storage.com/covers/a.png'
let cookie: string
let server: MongoMemoryServer

beforeAll(async () => {
  server = await MongoMemoryServer.create()
  process.env.MONGODB_URI = server.getUri()
  process.env.MONGODB_DB = 'lng-migrate-test'
  process.env.SESSION_SECRET = 't'.repeat(40)
  cookie = (await signInAs()).cookie
}, 120000)
afterAll(async () => {
  await (await getDb()).client.close()
  await server.stop()
})
beforeEach(async () => {
  for (const [k, v] of Object.entries({ R2_ACCOUNT_ID: 'a', R2_ACCESS_KEY_ID: 'i', R2_SECRET_ACCESS_KEY: 's', R2_BUCKET: 'b', R2_PUBLIC_URL: 'https://cdn.test' })) vi.stubEnv(k, v)
  put.mockReset()
  put.mockImplementation(async (_c: unknown, key: string) => `https://cdn.test/${key}`)
  vi.stubGlobal('fetch', vi.fn(async () => new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'image/png' } })))
  const db = await getDb()
  await db.collection('books').deleteMany({})
  await db.collection('series').deleteMany({})
  await db.collection('books').insertMany([
    { slug: 'a', title: 'on blob', coverUrl: BLOB_URL },
    { slug: 'b', title: 'on r2', coverUrl: 'https://cdn.test/covers/x.png' },
    { slug: 'c', title: 'local', coverUrl: '/Books/dreamscape-1.jpg' },
  ])
  await db.collection('series').insertOne({ name: 's', logoUrl: 'https://abc.public.blob.vercel-storage.com/covers/logo.webp' })
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

const call = (query = '', auth = true) => POST(new Request(`http://admin.test/api/admin/migrate-blob${query}`, { method: 'POST', headers: auth ? { cookie } : {} }))

describe('POST /api/admin/migrate-blob', () => {
  it('returns 401 without a session', async () => {
    expect((await call('', false)).status).toBe(401)
  })

  it('dry run lists only Blob urls and changes nothing', async () => {
    const body = await (await call()).json()
    expect(body).toMatchObject({ dryRun: true, remaining: 2 })
    expect(body.urls).toContain(BLOB_URL)
    expect(put).not.toHaveBeenCalled()
    expect(await (await getDb()).collection('books').countDocuments({ coverUrl: BLOB_URL })).toBe(1)
  })

  it('apply copies to R2, rewrites the urls, and leaves R2 and local urls alone', async () => {
    const body = await (await call('?apply=1')).json()
    expect(body.migrated).toHaveLength(2)
    expect(body.remaining).toBe(0)
    const db = await getDb()
    expect((await db.collection('books').findOne({ title: 'on blob' }))?.coverUrl).toMatch(/^https:\/\/cdn\.test\/covers\/[0-9a-f-]{36}\.png$/)
    expect((await db.collection('books').findOne({ title: 'local' }))?.coverUrl).toBe('/Books/dreamscape-1.jpg')
    expect((await db.collection('series').findOne({}))?.logoUrl).toMatch(/^https:\/\/cdn\.test\/covers\//)
    expect((await (await call()).json()).remaining).toBe(0)
  })

  it('keeps the old url and reports failure when the download fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('x', { status: 404 })))
    const body = await (await call('?apply=1')).json()
    expect(body.failed).toHaveLength(2)
    expect(body.remaining).toBe(2)
    expect(await (await getDb()).collection('books').countDocuments({ coverUrl: BLOB_URL })).toBe(1)
  })
})
