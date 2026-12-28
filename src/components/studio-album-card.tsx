'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { setAlbumVisibility } from '@/app/studio/actions'
import { DeleteAlbumButton } from '@/components/delete-album-button'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/components/ui/toast'
import type { Album } from '@/types'

export function StudioAlbumCard({ album, username }: { album: Album; username: string }) {
  const [visibility, setVisibility] = useState(album.visibility)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const { toast } = useToast()
  const href = `/${username}/albums/${album.id}`

  const onShowcase = visibility === 'showcase'

  function toggle() {
    const next = onShowcase ? 'private' : 'showcase'
    setError(null)
    setVisibility(next)
    startTransition(async () => {
      const res = await setAlbumVisibility(album.id, next)
      if (!res.ok) {
        setVisibility(onShowcase ? 'showcase' : 'private')
        setError(res.error)
        toast({ message: res.error, tone: 'error' })
        return
      }
      toast({
        message: next === 'showcase' ? 'Added to your portfolio' : 'Moved back to the studio',
        tone: 'success',
      })
    })
  }

  return (
    <article className="flex flex-col gap-3">
      <Link
        href={href}
        className="relative block aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted"
      >
        {album.images[0] ? (
          <Image src={album.images[0]} alt={album.title} fill className="object-cover" sizes="360px" />
        ) : null}
        {album.images.length > 1 ? (
          <span className="absolute right-2 top-2 rounded-full bg-background/80 px-2 py-0.5 font-mono text-[10px] text-muted-foreground backdrop-blur">
            {album.images.length}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-col gap-2.5 px-0.5">
        <div className="min-w-0">
          <Link href={href} className="truncate font-display text-sm font-semibold hover:underline">
            {album.title}
          </Link>
          <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
            {onShowcase ? 'In portfolio' : 'In studio'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            disabled={pending}
            role="switch"
            aria-checked={onShowcase}
            className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
          >
            <Switch checked={onShowcase} />
            {onShowcase ? 'In portfolio' : 'In studio'}
          </button>
          <DeleteAlbumButton albumId={album.id} />
        </div>

        {error ? <p className="text-xs text-red-400">{error}</p> : null}
      </div>
    </article>
  )
}
