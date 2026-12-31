import type { Metadata } from 'next'
import { LinkifiedText } from '@/components/linkified-text'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import {
  getMoreFromAuthor,
  getPollById,
  incrementPollViews,
  supabaseConfigured,
} from '@/lib/supabase/queries'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { PollCard } from '@/components/poll-card'
import { ReactionBar } from '@/components/reaction-bar'
import { BackButton } from '@/components/back-button'
import { ShareButton } from '@/components/share-button'
import { PollOwnerControls } from '@/components/poll-owner-controls'
import { MoreFromAuthor } from '@/components/more-from-author'
import { PencilIcon } from '@/components/visibility-icons'

type Props = { params: Promise<{ username: string; pollId: string }> }

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function loadPoll({ params: paramsPromise }: Props) {
  const params = await paramsPromise
  const { userId } = await auth()
  if (!supabaseConfigured() || !UUID_RE.test(params.pollId)) return null
  const poll = await getPollById(params.pollId, userId)
  if (!poll) return null
  if (poll.author.username.toLowerCase() !== params.username.toLowerCase()) return null

  const isOwner = userId === poll.ownerId
  if (poll.visibility !== 'showcase' && !isOwner) return null

  return { poll, isOwner, userId }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const loaded = await loadPoll({ params })
  if (!loaded) return { title: 'Not found — Plinth Alley' }
  return {
    title: `${loaded.poll.question} — @${loaded.poll.author.username}`,
    description: loaded.poll.description ?? undefined,
  }
}

export default async function PollPage({ params }: Props) {
  const loaded = await loadPoll({ params })
  if (!loaded) notFound()
  const { poll, isOwner, userId } = loaded

  if (!isOwner) await incrementPollViews(poll.id)

  const more = await getMoreFromAuthor(poll.ownerId, { kind: 'poll', id: poll.id })
  const posted = new Date(poll.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <BackButton fallback={`/${poll.author.username}`} label={`@${poll.author.username}`} />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <h1 className="text-3xl">{poll.question}</h1>
          {isOwner && poll.visibility !== 'showcase' ? (
            <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              <PencilIcon size={13} />
              Private preview
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
          <Link href={`/${poll.author.username}`}>
            <Avatar className="h-9 w-9">
              <AvatarImage src={poll.author.avatarUrl ?? undefined} alt={poll.author.username} />
              <AvatarFallback>{poll.author.username.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
          </Link>
          <div className="text-sm">
            <Link href={`/${poll.author.username}`} className="font-medium hover:underline">
              <span className="text-primary">@</span>
              {poll.author.username}
            </Link>
            <p className="text-muted-foreground">
              Posted {posted} · {poll.viewsCount} {poll.viewsCount === 1 ? 'view' : 'views'}
            </p>
          </div>

          <div className="flex w-full items-center gap-3 sm:ml-auto sm:w-auto">
            {poll.visibility === 'showcase' ? (
              <ShareButton path={`/${poll.author.username}/polls/${poll.id}`} title={poll.question} />
            ) : null}
            {isOwner ? (
              <PollOwnerControls
                pollId={poll.id}
                initialVisibility={poll.visibility}
                redirectOnDelete="/studio"
              />
            ) : null}
          </div>
        </div>

        {poll.description ? (
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
            <LinkifiedText text={poll.description} />
          </p>
        ) : null}

        <PollCard poll={poll} />

        <div className="border-t border-border pt-4">
          <ReactionBar
            target={{ kind: 'poll', id: poll.id }}
            summary={poll.reactions}
            canReact={Boolean(userId)}
          />
        </div>
      </div>

      <MoreFromAuthor items={more} username={poll.author.username} />
    </div>
  )
}
