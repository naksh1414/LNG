'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

// Fills the whole window. Browsers only allow true full screen after a tap, so it is requested on the first tap; the flipbook also has its own full-screen button.
export function BookViewer({ src, title }: { src: string; title: string }) {
  const root = useRef<HTMLDivElement>(null)
  const full = () => void root.current?.requestFullscreen?.().catch(() => {})
  useEffect(() => {
    const first = () => !document.fullscreenElement && full()
    document.addEventListener('pointerdown', first, { once: true })
    return () => document.removeEventListener('pointerdown', first)
  }, [])
  return (
    <div ref={root} className="fixed inset-0 z-50 bg-black">
      <iframe src={src} title={title} allowFullScreen className="size-full border-0" />
      <Link href="/scan" aria-label="Close book" className="absolute top-14 left-3 rounded-full bg-black/60 p-2 text-white backdrop-blur hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-white">
        <X aria-hidden="true" />
      </Link>
    </div>
  )
}
