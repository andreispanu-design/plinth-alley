'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { ImageLightbox } from '@/components/image-lightbox'

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === 'left' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
    </svg>
  )
}

/**
 * A set of renders. One image → a plain framed lightbox. Several → an inline
 * carousel (arrows, dots, a counter) that opens a full-screen gallery on click.
 */
export function WorkCarousel({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const n = images.length

  const go = useCallback(
    (delta: number) => setI((prev) => (prev + delta + n) % n),
    [n]
  )

  useEffect(() => {
    if (!zoomed) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false)
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [zoomed, go])

  if (n <= 1) {
    return <ImageLightbox src={images[0]} alt={alt} />
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted">
        <Image
          key={`bg-${i}`}
          src={images[i]}
          alt=""
          aria-hidden
          fill
          className="scale-110 object-cover blur-2xl"
          sizes="100vw"
        />
        <button
          type="button"
          onClick={() => setZoomed(true)}
          aria-label={`View “${alt}” full size (${i + 1} of ${n})`}
          className="absolute inset-0 cursor-zoom-in"
        >
          <Image
            src={images[i]}
            alt={`${alt} — ${i + 1} of ${n}`}
            fill
            priority={i === 0}
            className="object-contain"
            sizes="(min-width: 1024px) 1024px, 100vw"
          />
        </button>

        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous render"
          className="absolute left-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/70 text-foreground backdrop-blur transition-colors hover:bg-background"
        >
          <Chevron dir="left" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next render"
          className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/70 text-foreground backdrop-blur transition-colors hover:bg-background"
        >
          <Chevron dir="right" />
        </button>

        <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-background/80 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
          {i + 1} / {n}
        </span>
      </div>

      <div className="flex justify-center gap-1.5">
        {images.map((url, k) => (
          <button
            key={`${k}-${url}`}
            type="button"
            onClick={() => setI(k)}
            aria-label={`Render ${k + 1}`}
            aria-current={k === i ? 'true' : undefined}
            className={`h-1.5 rounded-full transition-all ${
              k === i ? 'w-6 bg-primary' : 'w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground/70'
            }`}
          />
        ))}
      </div>

      {zoomed ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setZoomed(false)}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-black/90 p-4 backdrop-blur-sm animate-in fade-in duration-200 sm:p-10"
        >
          <Image
            src={images[i]}
            alt=""
            aria-hidden
            fill
            className="scale-110 object-cover opacity-30 blur-3xl"
            sizes="100vw"
          />
          <button
            type="button"
            onClick={() => setZoomed(false)}
            aria-label="Close"
            className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-5 sm:top-5"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>

          <div
            className="relative flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous render"
              className="absolute left-0 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <Chevron dir="left" />
            </button>
            <div className="relative h-full w-full">
              <Image src={images[i]} alt={`${alt} — ${i + 1} of ${n}`} fill className="object-contain" sizes="100vw" />
            </div>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next render"
              className="absolute right-0 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <Chevron dir="right" />
            </button>
          </div>

          <p className="font-mono text-sm text-white/80">
            {i + 1} / {n}
            <span className="text-white/40"> · {alt}</span>
          </p>
        </div>
      ) : null}
    </div>
  )
}
