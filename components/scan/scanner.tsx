'use client'

import jsQR from 'jsqr'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

// Opens the rear camera and reads QR codes until one is found, then opens that book.
export function Scanner({ unknown }: { unknown: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const router = useRouter()
  const [error, setError] = useState('')
  useEffect(() => {
    let stream: MediaStream | undefined
    let raf = 0
    let done = false
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const tick = () => {
      const v = video.current
      if (done || !v || !ctx) return
      if (v.readyState === v.HAVE_ENOUGH_DATA && v.videoWidth) {
        canvas.width = v.videoWidth
        canvas.height = v.videoHeight
        ctx.drawImage(v, 0, 0)
        const hit = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height)
        if (hit?.data) {
          done = true
          router.push(`/scan/${encodeURIComponent(hit.data)}`)
          return
        }
      }
      raf = requestAnimationFrame(tick)
    }
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' } })
      .then((s) => {
        if (done) return s.getTracks().forEach((t) => t.stop())
        stream = s
        const v = video.current
        if (!v) return
        v.srcObject = s
        void v.play()
        raf = requestAnimationFrame(tick)
      })
      .catch(() => setError('Camera is blocked or not available. Allow camera access in your browser, then reload. The page must be opened over https.'))
    if (!navigator.mediaDevices) setError('This browser cannot open the camera here. Open the site over https.')
    return () => {
      done = true
      cancelAnimationFrame(raf)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [router])
  return (
    <div>
      {unknown && <p role="alert" className="mb-4 rounded-lg bg-[#fff1bf] px-4 py-3 text-sm font-medium">That QR code is not one of our books. Try another.</p>}
      {error ? (
        <p role="alert" className="rounded-lg border-2 border-foreground px-4 py-3">{error}</p>
      ) : (
        <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-2xl bg-foreground">
          <video ref={video} muted playsInline className="size-full object-cover" aria-label="Camera view" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-[18%] rounded-2xl border-4 border-white/90" />
        </div>
      )}
    </div>
  )
}
