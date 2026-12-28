'use client'

import { useState, type ReactNode } from 'react'
import { GalleryViewer } from '@/components/gallery-viewer'

/** Any element that opens the full-screen viewer over a set of images. */
export function GalleryTrigger({
  images,
  alt,
  artist,
  startIndex = 0,
  className,
  children,
}: {
  images: string[]
  alt: string
  artist?: string
  startIndex?: number
  className?: string
  children: ReactNode
}) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <>
      <button type="button" onClick={() => setOpen(startIndex)} aria-label={`View “${alt}” full size`} className={className}>
        {children}
      </button>
      {open !== null ? (
        <GalleryViewer images={images} alt={alt} artist={artist} index={open} onIndexChange={setOpen} onClose={() => setOpen(null)} />
      ) : null}
    </>
  )
}
