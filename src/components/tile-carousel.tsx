'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === 'left' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
    </svg>
  )
}

/**
 * The images of a multi-image album inside a feed card. Native horizontal
 * scroll-snap does the swiping on touch; arrows step through on desktop.
 * Every slide links to the album's page.
 */
export function TileCarousel({ images, href, title }: { images: string[]; href: string; title: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const n = images.length

  function go(to: number) {
    const track = trackRef.current
    if (!track) return
    const next = Math.max(0, Math.min(n - 1, to))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollTo({ left: next * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' })
  }

  function onScroll() {
    const track = trackRef.current
    if (!track || track.clientWidth === 0) return
    setIndex(Math.round(track.scrollLeft / track.clientWidth))
  }

  const arrow =
    'absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm transition-opacity hover:bg-card focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:hidden sm:opacity-0 sm:group-hover:opacity-100'

  return (
    <>
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="no-scrollbar absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {images.map((src, i) => (
          <Link
            key={`${i}-${src}`}
            href={href}
            aria-label={`${title} — image ${i + 1} of ${n}`}
            className="relative h-full w-full shrink-0 snap-start"
          >
            <Image
              src={src}
              alt=""
              fill
              className="object-cover"
              sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw"
            />
          </Link>
        ))}
      </div>

      <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous image" className={`${arrow} left-3`}>
        <Chevron dir="left" />
      </button>
      <button type="button" onClick={() => go(index + 1)} disabled={index === n - 1} aria-label="Next image" className={`${arrow} right-3`}>
        <Chevron dir="right" />
      </button>

      {/* Same visibility as the arrows: always on touch screens, on hover (or keyboard focus) from sm up. */}
      <div aria-hidden className="pointer-events-none absolute right-3 top-3 z-10 flex gap-1.5 rounded-full bg-black/35 px-2 py-1.5 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        {images.map((_, i) => (
          <span key={i} className={`h-1.5 rounded-full transition-all ${i === index ? 'w-4 bg-white' : 'w-1.5 bg-white/60'}`} />
        ))}
      </div>
    </>
  )
}
