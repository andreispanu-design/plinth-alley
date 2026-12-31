import Image from 'next/image'
import Link from 'next/link'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { GalleryTrigger } from '@/components/gallery-trigger'
import { PencilIcon } from '@/components/visibility-icons'
import type { Author } from '@/types'

/** Spotify-style album header — a large, pronounced cover with the title beside it. */
export function AlbumHero({
  title,
  images,
  author,
  posted,
  viewsCount,
  isPrivate,
}: {
  title: string
  images: string[]
  author: Author
  posted: string
  viewsCount: number
  isPrivate: boolean
}) {
  const cover = images[0]
  const imagesCount = images.length
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
      <GalleryTrigger
        images={images}
        alt={title}
        artist={author.username}
        className="group relative block aspect-square w-full shrink-0 cursor-zoom-in overflow-hidden rounded-xl border border-border bg-muted shadow-[0_0_70px_-20px_oklch(0.7_0.15_210_/_0.55)] sm:w-60 md:w-72"
      >
        <Image
          src={cover}
          alt=""
          fill
          priority
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(min-width: 768px) 288px, 100vw"
        />
        <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
          Click to enlarge
        </span>
      </GalleryTrigger>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          Album{imagesCount > 1 ? ` · ${imagesCount} images` : ''}
        </span>
        <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl md:text-5xl">
          {title}
        </h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <Link href={`/${author.username}`} className="flex items-center gap-2 font-medium hover:underline">
            <Avatar className="h-6 w-6">
              <AvatarImage src={author.avatarUrl ?? undefined} alt={author.username} />
              <AvatarFallback className="text-[10px]">{author.username.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span>
              <span className="text-primary">@</span>
              {author.username}
            </span>
          </Link>
          <span className="text-muted-foreground">
            · {posted} · {viewsCount} {viewsCount === 1 ? 'view' : 'views'}
          </span>
          {isPrivate ? (
            <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              <PencilIcon size={13} />
              Private preview
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}
