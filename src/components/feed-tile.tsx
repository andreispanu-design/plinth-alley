import Image from 'next/image'
import Link from 'next/link'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { PollIcon } from '@/components/icons'
import { TileCarousel } from '@/components/tile-carousel'
import type { FeedItem, ReactionSummary } from '@/types'

function reactionTotal(r: ReactionSummary) {
  return Object.values(r.counts).reduce((sum, n) => sum + n, 0)
}

/**
 * A compact gallery card for the homepage grid: fixed 4:3 cover, title, artist.
 * The whole card opens the piece's own page, where reacting and voting happen.
 */
export function FeedTile({ item }: { item: FeedItem }) {
  const isAlbum = item.kind === 'album'
  const author = isAlbum ? item.album.author : item.poll.author
  const id = isAlbum ? item.album.id : item.poll.id
  const title = isAlbum ? item.album.title : item.poll.question
  const cover = isAlbum ? item.album.images[0] : item.poll.options.find((o) => o.imageUrl)?.imageUrl
  const href = `/${author.username}/${isAlbum ? 'albums' : 'polls'}/${id}`
  const reactions = reactionTotal(isAlbum ? item.album.reactions : item.poll.reactions)
  const imageCount = isAlbum ? item.album.images.length : 0

  const meta = isAlbum
    ? reactions > 0
      ? `${reactions} ${reactions === 1 ? 'reaction' : 'reactions'}`
      : null
    : `${item.poll.totalVotes} ${item.poll.totalVotes === 1 ? 'vote' : 'votes'}`

  return (
    <article className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted">
      {/* The image opens the piece. The artist link below sits above it (links can't nest). */}
      {isAlbum && imageCount > 1 ? (
        <TileCarousel images={item.album.images} href={href} title={title} />
      ) : (
        <Link href={href} aria-label={title} className="absolute inset-0">
          {cover ? (
            <Image
              src={cover}
              alt=""
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw"
            />
          ) : null}
        </Link>
      )}

      {!isAlbum ? (
        <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs font-medium text-foreground shadow-sm">
          <PollIcon className="text-[12px] text-primary" />
          {item.poll.isClosed ? 'Poll · closed' : 'Poll · open'}
        </span>
      ) : null}

      {/* Title + artist on a dark fade along the bottom edge, always visible (touch has no hover). */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-4 pb-3 pt-10">
        <p className="truncate font-display text-base font-extrabold tracking-[-0.02em] text-white sm:text-lg">{title}</p>
        <div className="mt-1 flex items-center justify-between gap-3">
          <Link
            href={`/${author.username}`}
            className="pointer-events-auto relative flex min-w-0 items-center gap-1.5 text-xs text-white/90 hover:text-white hover:underline"
          >
            <Avatar className="h-5 w-5 shrink-0 ring-white/40">
              <AvatarImage src={author.avatarUrl ?? undefined} alt="" />
              <AvatarFallback className="text-[8px]">{author.username.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="truncate">@{author.username}</span>
          </Link>
          {meta ? <span className="shrink-0 text-[11px] text-white/80">{meta}</span> : null}
        </div>
      </div>
    </article>
  )
}
