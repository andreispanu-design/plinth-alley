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
    <article className="flex flex-col gap-3.5">
      <div className="flex items-center gap-2.5 px-0.5">
        <Link href={`/${username}`} className="shrink-0">
          <Avatar className="h-8 w-8">
            <AvatarImage src={avatarUrl ?? undefined} alt={username} />
            <AvatarFallback className="text-[10px]">{username.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            href={`/${username}/albums/${album.id}`}
            className="block truncate font-display text-base font-semibold hover:underline"
          >
            {album.title}
          </Link>
          <div className="flex items-center gap-1.5">
            <Link href={`/${username}`} className="truncate text-xs text-muted-foreground hover:underline">
              <span className="text-primary">@</span>
              {username}
            </Link>
            {showFollow ? (
              <FollowButton username={username} initialFollowing={viewerFollows} canFollow={canFollow} variant="icon" />
            ) : null}
          </div>
        </div>
      </div>

      <WorkCarousel images={album.images} alt={album.title} />

      <div className="px-0.5">
        <ReactionBar target={{ kind: 'album', id: album.id }} summary={album.reactions} canReact={canReact} />
      </div>
    </article>
  )
}
