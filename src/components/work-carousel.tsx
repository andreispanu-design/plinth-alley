'use client'

import { useCallback, useState } from 'react'
import Image from 'next/image'
import { ImageLightbox } from '@/components/image-lightbox'
import { GalleryViewer } from '@/components/gallery-viewer'

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === 'left' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
    </svg>
  )
}

/**
 * A set of images. One image → a plain framed lightbox. Several → an inline
 * carousel (arrows, dots, a counter) that opens a full-screen gallery on click.
 */
export function WorkCarousel({ images, alt, artist }: { images: string[]; alt: string; artist?: string }) {
  const [i, setI] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const n = images.length

  const go = useCallback(
    (delta: number) => setI((prev) => (prev + delta + n) % n),
    [n]
  )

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
          aria-label="Previous image"
          className="absolute left-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/70 text-foreground backdrop-blur transition-colors hover:bg-background"
        >
          <Chevron dir="left" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next image"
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
            aria-label={`Image ${k + 1}`}
            aria-current={k === i ? 'true' : undefined}
            className={`h-1.5 rounded-full transition-all ${
              k === i ? 'w-6 bg-primary' : 'w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground/70'
            }`}
          />
        ))}
      </div>

      {zoomed ? (
        <GalleryViewer images={images} alt={alt} artist={artist} index={i} onIndexChange={setI} onClose={() => setZoomed(false)} />
      ) : null}
    </div>
  )
}
