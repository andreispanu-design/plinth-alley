'use client'

import { useCallback, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === 'left' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
    </svg>
  )
}

const SWIPE_PX = 50

/**
 * Full-screen viewer for an album's images. Step through with the arrows,
 * the ← → keys, or a horizontal swipe on touch; Escape or a click outside closes.
 */
export function GalleryViewer({
  images,
  alt,
  artist,
  index,
  onIndexChange,
  onClose,
}: {
  images: string[]
  alt: string
  /** Username shown as "by @artist" in the caption. */
  artist?: string
  index: number
  onIndexChange: (next: number) => void
  onClose: () => void
}) {
  const n = images.length
  const startX = useRef<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const go = useCallback((delta: number) => onIndexChange((index + delta + n) % n), [index, n, onIndexChange])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && n > 1) go(1)
      else if (e.key === 'ArrowLeft' && n > 1) go(-1)
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [go, n, onClose])

  // Focus the close button on open so keyboard users land inside the dialog.
  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  function onTouchStart(e: React.TouchEvent) {
    startX.current = e.touches[0]?.clientX ?? null
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (startX.current === null || n < 2) return
    const dx = (e.changedTouches[0]?.clientX ?? startX.current) - startX.current
    startX.current = null
    if (Math.abs(dx) >= SWIPE_PX) go(dx < 0 ? 1 : -1)
  }

  const navBtn =
    'absolute z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      onClick={onClose}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-black/90 p-4 backdrop-blur-sm animate-in fade-in duration-200 motion-reduce:animate-none sm:p-10"
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close"
        className={`${navBtn} right-3 top-3 sm:right-5 sm:top-5`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      <div className="relative flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
        {n > 1 ? (
          <button type="button" onClick={() => go(-1)} aria-label="Previous image" className={`${navBtn} left-0`}>
            <Chevron dir="left" />
          </button>
        ) : null}
        <div className="relative h-full w-full">
          <Image
            key={images[index]}
            src={images[index]}
            alt={n > 1 ? `${alt} — ${index + 1} of ${n}` : alt}
            fill
            priority
            className="object-contain"
            sizes="100vw"
          />
        </div>
        {n > 1 ? (
          <button type="button" onClick={() => go(1)} aria-label="Next image" className={`${navBtn} right-0`}>
            <Chevron dir="right" />
          </button>
        ) : null}
      </div>

      <div
        className="flex w-full max-w-6xl flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1 text-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="min-w-0 text-white/60">
          <span className="font-medium text-white">{alt}</span>
          {artist ? (
            <>
              {' '}by{' '}
              <Link href={`/${artist}`} className="text-white/80 underline-offset-2 hover:text-white hover:underline">
                @{artist}
              </Link>
            </>
          ) : null}
        </p>
        {n > 1 ? (
          <p className="tabular-nums text-white/60" aria-live="polite">
            {index + 1} / {n}
          </p>
        ) : null}
      </div>
    </div>
  )
}
