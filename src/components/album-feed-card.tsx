import Link from 'next/link'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ReactionBar } from '@/components/reaction-bar'
import { WorkCarousel } from '@/components/work-carousel'
import { FollowButton } from '@/components/follow-button'
import type { FeedAlbum } from '@/types'

export function AlbumFeedCard({
  album,
  canReact,
  viewerId,
  viewerFollows,
}: {
  album: FeedAlbum
  canReact: boolean
  viewerId: string | null
  viewerFollows: boolean
}) {
  const { username, avatarUrl } = album.author
  const showFollow = viewerId !== album.ownerId
  const canFollow = Boolean(viewerId)

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div className="p-3 pb-0">
        <WorkCarousel images={album.images} alt={album.title} />
      </div>

      <div className="flex flex-col gap-3 px-4 pb-4 pt-3.5">
        <div className="min-w-0">
          <Link
            href={`/${username}/albums/${album.id}`}
            className="block truncate font-display text-lg font-extrabold tracking-[-0.02em] hover:underline"
          >
            {album.title}
          </Link>
          <div className="mt-1 flex items-center gap-2">
            <Link href={`/${username}`} className="flex min-w-0 items-center gap-2 text-sm text-[#3A352F] hover:underline">
              <Avatar className="h-6 w-6 shrink-0">
                <AvatarImage src={avatarUrl ?? undefined} alt="" />
                <AvatarFallback className="text-[9px]">{username.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="truncate">@{username}</span>
            </Link>
            {showFollow ? (
              <FollowButton username={username} initialFollowing={viewerFollows} canFollow={canFollow} variant="icon" />
            ) : null}
          </div>
        </div>

        <ReactionBar target={{ kind: 'album', id: album.id }} summary={album.reactions} canReact={canReact} />
      </div>
    </article>
  )
}
