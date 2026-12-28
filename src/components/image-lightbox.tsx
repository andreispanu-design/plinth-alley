'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Image from 'next/image'

/** Lock page scroll without the layout jumping when the scrollbar disappears. */
function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    const { body, documentElement } = document
    const scrollbar = window.innerWidth - documentElement.clientWidth
    const prevOverflow = body.style.overflow
    const prevPad = body.style.paddingRight
    body.style.overflow = 'hidden'
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
    return () => {
      body.style.overflow = prevOverflow
      body.style.paddingRight = prevPad
    }
  }, [active])
}

/**
 * An artwork that expands to a full-screen lightbox on click.
 *
 * - Default: renders its own framed, contained hero image.
 * - Pass `children` + `className` to use any element as the trigger
 *   (e.g. a small thumbnail in Studio).
 *
 * Closes on Escape, or a click anywhere in the overlay (including the image).
 */
export function ImageLightbox({
  src,
  alt,
  children,
  className,
}: {
  src: string
  alt: string
  children?: ReactNode
  className?: string
}) {
  const [open, setOpen] = useState(false)
  useScrollLock(open)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`View “${alt}” full size`}
        className={
          className ??
          'group relative block aspect-video w-full cursor-zoom-in overflow-hidden rounded-lg border border-border bg-muted'
        }
      >
        {children ?? (
          <>
            <Image
              src={src}
              alt=""
              aria-hidden
              fill
              className="scale-110 object-cover blur-2xl"
              sizes="100vw"
            />
            <Image
              src={src}
              alt={alt}
              fill
              priority
              className="object-contain"
              sizes="(min-width: 1024px) 896px, 100vw"
            />
            <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
              Click to enlarge
            </span>
          </>
        )}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-black/90 p-4 backdrop-blur-sm animate-in fade-in duration-200 sm:p-10"
        >
          <Image
            src={src}
            alt=""
            aria-hidden
            fill
            className="scale-110 object-cover opacity-30 blur-3xl"
            sizes="100vw"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-5 sm:top-5"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>

          <div className="relative min-h-0 w-full max-w-6xl flex-1 cursor-zoom-out animate-in zoom-in-95 duration-200">
            <Image src={src} alt={alt} fill className="object-contain" sizes="100vw" />
          </div>

          <p className="max-w-[90vw] truncate text-center text-sm text-white/80">
            {alt}
            <span className="text-white/40"> · Esc or click anywhere to close</span>
          </p>
        </div>
      ) : null}
    </>
  )
}
