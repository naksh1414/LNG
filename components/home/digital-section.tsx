import { ArrowUpRight, MonitorPlay, Play } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Reveal } from '@/components/reveal'
import { econtentUrl, site } from '@/lib/site'

// SAMPLE TEXT: short placeholder descriptions. Replace with the real features of the e-content and the app.
const phone = 'absolute overflow-hidden rounded-[1.6rem] border-[5px] border-foreground bg-background shadow-2xl'

export function DigitalSection() {
  return (
    <section aria-labelledby="digital-heading" className="mx-auto max-w-6xl 2xl:max-w-[100rem] px-5 py-8 md:py-12">
      <Reveal>
        <h2 id="digital-heading" className="text-3xl font-bold tracking-[-0.03em] text-balance md:text-4xl">
          Learning beyond the page
        </h2>
        <p className="mt-3 max-w-[48ch] text-base text-foreground/75 md:text-lg">E-content for the classroom and an app for practice at home.</p>
      </Reveal>

      <Reveal className="mt-8">
        <Link
          href={econtentUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Digital learning: Open e-content"
          className="group flex items-center gap-4 rounded-2xl bg-[#e1eafa] p-4 pr-5 transition-colors duration-300 hover:bg-[#d3e0f6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent md:p-5"
        >
          <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-background/70 md:size-14">
            <MonitorPlay className="size-6 md:size-7" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold tracking-[-0.01em]">Digital learning</span>
            <span className="mt-0.5 block text-sm text-foreground/75">E-content that goes with the books, ready to use in the classroom.</span>
          </span>
          <span className="flex shrink-0 items-center gap-1 text-sm font-semibold max-sm:sr-only">
            Open e-content
            <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
          </span>
        </Link>
      </Reveal>

      <Reveal delay={0.08} className="mt-4">
        <div className="relative overflow-hidden rounded-3xl bg-[#2d5ba6] text-white">
          <div aria-hidden="true" className="absolute -top-16 -right-10 size-64 rounded-full bg-[#eb2891]/80 blur-sm" />
          <div aria-hidden="true" className="absolute -right-24 -bottom-24 size-72 rounded-full bg-[#fdcc2d]" />
          <div className="relative grid items-center gap-8 px-6 pt-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:px-12 md:py-14">
            <div className="max-md:pb-2">
              <p className="text-sm font-semibold tracking-wide text-white/80 uppercase">The Learn N Grow app</p>
              <h3 className="mt-3 text-3xl leading-[1.05] font-extrabold tracking-[-0.03em] text-balance md:text-5xl">Your child&rsquo;s books, in your pocket.</h3>
              <p className="mt-4 max-w-[40ch] text-base text-white/85 md:text-lg">Books and lessons on your phone, for practice at home.</p>
              {site.app.url && (
                <div className="mt-8 flex items-center gap-5">
                  <Image src="/app/play-qr.svg" alt="QR code for the Google Play page" width={112} height={112} className="size-28 shrink-0 rounded-xl bg-white p-2 max-md:hidden" unoptimized />
                  <div className="flex flex-col gap-3">
                    <p className="text-sm font-medium text-white/85 max-md:hidden">Scan with your phone camera, or</p>
                    <Link
                      href={site.app.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-3 self-start rounded-xl bg-black px-5 py-3 text-left transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
                    >
                      <Play aria-hidden="true" className="size-6 fill-current" />
                      <span className="leading-tight">
                        <span className="block text-[0.65rem] tracking-wide uppercase">Get it on</span>
                        <span className="block text-lg font-semibold">Google Play</span>
                      </span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
            <div aria-hidden="true" className="relative mx-auto h-[19rem] w-[9.5rem] md:h-[24rem] md:w-[12rem]">
              <div className={`${phone} inset-0`}>
                <div className="flex size-full items-center justify-center bg-white p-8">
                  <Image src="/logo.png" alt="" width={300} height={158} className="w-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
