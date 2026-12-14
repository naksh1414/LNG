import Link from 'next/link'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { findFlipbooks } from '@/lib/flipbooks/find'

export const metadata = { title: 'Read online', description: 'Read Learn N Grow books online.' }

export default async function ReadPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams
  const books = findFlipbooks(q)
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-10 pb-24 md:pt-14">
        <h1 className="text-5xl font-extrabold tracking-[-0.045em]">Read online</h1>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((b) => (
            <li key={b.id}>
              <Link href={`/read/${b.id}`} className="block rounded-lg border-2 border-foreground px-5 py-4 font-semibold hover:bg-foreground hover:text-background">
                {b.title}
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  )
}
