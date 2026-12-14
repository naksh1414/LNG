import { notFound } from 'next/navigation'
import { BookViewer } from '@/components/scan/book-viewer'
import manifest from '@/lib/flipbooks/manifest.json'

// Where the unzipped flipbooks are served from: another host/CDN, or this site's own /flipbooks route.
const flipbookBase = (process.env.FLIPBOOK_BASE_URL ?? '/flipbooks').replace(/\/$/, '')

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  const book = manifest.find((b) => b.id === id)
  return { title: book?.title ?? 'Book not found' }
}

export default async function ReadBookPage({ params }: Props) {
  const { id } = await params
  const book = manifest.find((b) => b.id === id)
  if (!book) notFound()
  return <BookViewer src={`${flipbookBase}/${book.id}/index.html`} title={book.title} />
}
