import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { Scanner } from '@/components/scan/scanner'

export const metadata = { title: 'Scan QR', description: 'Scan the QR code in a Learn N Grow book to read it online.' }

export default async function ScanPage({ searchParams }: { searchParams: Promise<{ unknown?: string }> }) {
  const { unknown } = await searchParams
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-10 pb-24 md:pt-14">
        <h1 className="text-4xl font-extrabold tracking-[-0.04em] md:text-5xl">Scan a book&rsquo;s QR code</h1>
        <p className="mt-3 mb-8 max-w-[48ch] text-lg text-foreground/75">Point your camera at the QR code in your book. It opens in full screen.</p>
        <Scanner unknown={unknown === '1'} />
      </main>
      <SiteFooter />
    </>
  )
}
