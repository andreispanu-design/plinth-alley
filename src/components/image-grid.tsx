'use client'

import { useState } from 'react'
import Image from 'next/image'
import { GalleryViewer } from '@/components/gallery-viewer'

/**
 * A tiled wall of an album's images. Clicking one opens the full-screen
 * viewer at that image, and from there you can step through the rest.
 */
export function ImageGrid({ images, alt, artist }: { images: string[]; alt: string; artist?: string }) {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {images.map((src, i) => (
          <button
            key={`${i}-${src}`}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`View “${alt}” full size (${i + 1} of ${images.length})`}
            className="group relative block aspect-video w-full cursor-zoom-in overflow-hidden rounded-md border border-border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Image src={src} alt="" fill className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none" sizes="(min-width: 640px) 33vw, 50vw" />
          </button>
        ))}
      </div>

      {open !== null ? (
        <GalleryViewer images={images} alt={alt} artist={artist} index={open} onIndexChange={setOpen} onClose={() => setOpen(null)} />
      ) : null}
    </>
  )
}
