'use client'

import { useState, useTransition } from 'react'
import { VisibilityChip } from '@/components/visibility-chip'
import Image from 'next/image'
import Link from 'next/link'
import { setPollVisibility } from '@/app/studio/actions'
import { DeletePollButton } from '@/components/delete-poll-button'
import { TrophyIcon } from '@/components/icons'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/components/ui/toast'
import type { Poll } from '@/types'

export function StudioPollCard({ poll, username }: { poll: Poll; username: string }) {
  const [visibility, setVisibility] = useState(poll.visibility)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const { toast } = useToast()
  const href = `/${username}/polls/${poll.id}`

  const onShowcase = visibility === 'showcase'
  const cover = poll.options[0]?.imageUrl ?? null
  const leader = poll.options.reduce(
    (best, o) => (o.votes > (best?.votes ?? -1) ? o : best),
    null as Poll['options'][number] | null
  )

  function toggle() {
    const next = onShowcase ? 'private' : 'showcase'
    setError(null)
    setVisibility(next)
    startTransition(async () => {
      const res = await setPollVisibility(poll.id, next)
      if (!res.ok) {
        setVisibility(onShowcase ? 'showcase' : 'private')
        setError(res.error)
        toast({ message: res.error, tone: 'error' })
        return
      }
      toast({
        message: next === 'showcase' ? 'On show in your portfolio' : 'Private again — only you can see it',
        tone: 'success',
      })
    })
  }

  return (
    <article className="flex flex-col gap-3">
      <Link href={href} className="relative block aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted">
        {cover ? <Image src={cover} alt={poll.question} fill className="object-cover" sizes="360px" /> : null}
        {poll.isClosed && poll.totalVotes > 0 && leader ? (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-foreground px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-background">
            <TrophyIcon className="text-[11px]" />
            Winner
          </span>
        ) : (
          <span className="absolute left-2 top-2 rounded-full border border-primary/40 bg-background/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.13em] text-primary backdrop-blur">
            {poll.isClosed ? 'Closed' : 'Open'}
          </span>
        )}
        <VisibilityChip onShow={onShowcase} className="absolute bottom-2 left-2 shadow-sm" />
      </Link>

      <div className="flex flex-col gap-2.5 px-0.5">
        <div className="min-w-0">
          <Link href={href} className="truncate font-display text-sm font-semibold hover:underline">
            {poll.question}
          </Link>
          <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
            {poll.totalVotes} {poll.totalVotes === 1 ? 'vote' : 'votes'}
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
            Show in portfolio
          </button>
          <DeletePollButton pollId={poll.id} />
        </div>

        {error ? <p className="text-xs text-led">{error}</p> : null}
      </div>
    </article>
  )
}
