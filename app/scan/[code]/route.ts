import { findFlipbookByCode } from '@/lib/flipbooks/find'

// The scanner sends the decoded QR text here: a known book goes to its reader, anything else back to the scanner.
// The Location is relative on purpose: req.url holds the server's own host (localhost) behind a tunnel or proxy.
export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }): Promise<Response> {
  const { code } = await params
  const book = findFlipbookByCode(decodeURIComponent(code))
  return new Response(null, { status: 307, headers: { Location: book ? `/read/${book.id}` : '/scan?unknown=1' } })
}
