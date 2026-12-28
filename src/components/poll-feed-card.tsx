import Link from 'next/link'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { PollCard } from '@/components/poll-card'
import { ReactionBar } from '@/components/reaction-bar'
import { FollowButton } from '@/components/follow-button'
import { SignalIcon } from '@/components/icons'
import type { FeedPoll } from '@/types'

export function PollFeedCard({
  poll,
  canReact,
  viewerId,
  viewerFollows,
}: {
  poll: FeedPoll
  canReact: boolean
  viewerId: string | null
  viewerFollows: boolean
}) {
  const { username, avatarUrl } = poll.author
  const href = `/${username}/polls/${poll.id}`
  const showFollow = viewerId !== poll.ownerId
  const canFollow = Boolean(viewerId)

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-3 space-y-0 p-4 sm:p-5">
        <Link href={`/${username}`} className="shrink-0">
          <Avatar>
            <AvatarImage src={avatarUrl ?? undefined} alt={username} />
            <AvatarFallback>{username.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <Link href={`/${username}`} className="min-w-0 truncate text-sm font-medium leading-none hover:underline">
              <span className="text-primary">@</span>
              {username}
            </Link>
            {showFollow ? (
              <FollowButton username={username} initialFollowing={viewerFollows} canFollow={canFollow} variant="icon" />
            ) : null}
          </div>
          <Link href={href} className="mt-1 block truncate text-sm text-muted-foreground hover:underline">
            {poll.question}
          </Link>
        </div>
        {poll.isClosed ? (
          <span className="ml-auto shrink-0 rounded-full bg-muted px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.13em] text-muted-foreground">
            Poll · closed
          </span>
        ) : (
          <span className="ml-auto flex shrink-0 items-center gap-2 rounded-full border border-led/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.13em] text-foreground">
            <SignalIcon dir="left" className="animate-pulse text-[13px] text-led" />
            Poll · open
            <SignalIcon dir="right" className="animate-pulse text-[13px] text-led" />
          </span>
        )}
      </CardHeader>

      <CardContent className="flex flex-col gap-4 p-4 pt-0 sm:p-5 sm:pt-0">
        {poll.description ? (
          <p className="whitespace-pre-line text-sm text-muted-foreground">{poll.description}</p>
        ) : null}

        <PollCard poll={poll} />

        <ReactionBar target={{ kind: 'poll', id: poll.id }} summary={poll.reactions} canReact={canReact} />
      </CardContent>
    </Card>
  )
}
