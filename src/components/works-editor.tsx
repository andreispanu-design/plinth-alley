'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { MAX_ALBUM_IMAGES } from '@/lib/constants'

const ACCEPT = 'image/png,image/jpeg,image/webp'
const MAX_BYTES = 5 * 1024 * 1024

/** The same dashed "+" tile as NewWorkCard, sized to sit in the thumbnail grid. */
function AddWorksTile({
  onAdd,
  disabled,
  large,
}: {
  onAdd: (url: string) => void
  disabled?: boolean
  /** Fill the parent's free space (the empty state) instead of a thumbnail-sized tile. */
  large?: boolean
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (!files.length) return
    setError(null)
    setUploading(true)
    try {
      for (const file of files) {
        if (!ACCEPT.split(',').includes(file.type)) {
          setError('Use PNG, JPG or WEBP.')
          continue
        }
        if (file.size > MAX_BYTES) {
          setError('Each file must be under 5MB.')
          continue
        }
        const body = new FormData()
        body.append('file', file)
        const res = await fetch('/api/upload', { method: 'POST', body })
        const data = (await res.json()) as { url?: string; error?: string }
        if (!res.ok || !data.url) {
          setError(data.error ?? 'Upload failed.')
          continue
        }
        onAdd(data.url)
      }
    } catch {
      setError('Upload failed. Check your connection.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className={`flex flex-col gap-1.5 ${large ? 'flex-1' : ''}`}>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        onChange={handleFiles}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || uploading}
        className={`group flex flex-col items-center justify-center gap-2 rounded-[10px] ${large ? 'min-h-[280px] flex-1 gap-3' : 'aspect-video'} border-[1.5px] border-dashed border-foreground/20 bg-background text-center transition-colors hover:border-primary hover:bg-primary/5 disabled:pointer-events-none disabled:opacity-50`}
      >
        <span className={`flex items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:scale-110 ${large ? 'h-12 w-12' : 'h-9 w-9'}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
        <span className={large ? 'text-base font-medium' : 'text-sm font-medium'}>
          {uploading ? 'Uploading…' : 'Add images'}
        </span>
        <span className="text-xs text-muted-foreground">
          PNG, JPG or WEBP · 5MB
        </span>
      </button>
      {error ? <p className="text-xs text-led">{error}</p> : null}
    </div>
  )
}

/**
 * Add, reorder and remove images — a thumbnail grid with a cover badge on
 * the first image, move arrows, a remove link, and an "+" add tile among the
 * thumbnails. Used both when creating an album and editing one afterward.
 */
export function WorksEditor({
  images,
  onChange,
  onRemove,
  disabled,
  fillEmpty,
}: {
  images: string[]
  onChange: (next: string[]) => void
  /** If given, used for the remove button instead of onChange — lets the caller gate it behind a confirmation. */
  onRemove?: (index: number) => void
  disabled?: boolean
  /** With no images yet, let the add tile fill the parent's free space. */
  fillEmpty?: boolean
}) {
  function move(i: number, dir: -1 | 1) {
    const j = i + dir
    if (j < 0 || j >= images.length) return
    const next = [...images]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }

  if (fillEmpty && images.length === 0) {
    return (
      <div className="flex flex-1 flex-col">
        <AddWorksTile large onAdd={(url) => onChange([...images, url])} disabled={disabled} />
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {images.map((url, i) => (
        <div key={`${i}-${url}`} className="relative overflow-hidden rounded-md border border-border">
          <div className="relative aspect-video w-full bg-muted">
            <Image src={url} alt={`Image ${i + 1}`} fill className="object-cover" sizes="240px" unoptimized />
          </div>
          {i === 0 ? (
            <span className="absolute left-1.5 top-1.5 rounded-full bg-primary px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide text-primary-foreground">
              Cover
            </span>
          ) : null}
          <div className="absolute right-1.5 top-1.5 flex gap-1">
            <button
              type="button"
              onClick={() => move(i, -1)}
              disabled={disabled || i === 0}
              aria-label="Move earlier"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur transition-colors hover:bg-background disabled:pointer-events-none disabled:opacity-30"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => move(i, 1)}
              disabled={disabled || i === images.length - 1}
              aria-label="Move later"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur transition-colors hover:bg-background disabled:pointer-events-none disabled:opacity-30"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => (onRemove ? onRemove(i) : onChange(images.filter((_, idx) => idx !== i)))}
              aria-label="Remove"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-background/80 text-led backdrop-blur transition-colors hover:bg-background disabled:pointer-events-none disabled:opacity-30"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>
      ))}

      {images.length < MAX_ALBUM_IMAGES ? (
        <AddWorksTile onAdd={(url) => onChange([...images, url])} disabled={disabled} />
      ) : null}
    </div>
  )
}
