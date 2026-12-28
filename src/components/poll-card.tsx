'use client'

import { useMemo, useState, useTransition } from 'react'
import Image from 'next/image'
import { castVote } from '@/app/actions'
import { pollTiming } from '@/lib/format'
import { useToast } from '@/components/ui/toast'
import { BrakeIcon, FlagIcon, SignalIcon } from '@/components/icons'
import type { Poll } from '@/types'

export function PollCard({ poll }: { poll: Poll }) {
  const [myOptionId, setMyOptionId] = useState(poll.myOptionId)
  const [selected, setSelected] = useState<string | null>(null)
  const [votes, setVotes] = useState(() => new Map(poll.options.map((o) => [o.id, o.votes])))
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const { toast } = useToast()

  const voted = myOptionId !== null
  const showResults = voted || poll.isClosed
  const total = useMemo(() => [...votes.values()].reduce((s, n) => s + n, 0), [votes])
  const hasImages = poll.options.some((o) => o.imageUrl)
  const leaderId = useMemo(() => {
    let best: string | null = null
    let bestN = -1
    for (const [id, n] of votes) if (n > bestN) [best, bestN] = [id, n]
    return total > 0 ? best : null
  }, [votes, total])

  function submit() {
    if (!selected) return
    const choice = selected
    setError(null)
    setMyOptionId(choice)
    setVotes((prev) => {
      const next = new Map(prev)
      next.set(choice, (next.get(choice) ?? 0) + 1)
      return next
    })
    startTransition(async () => {
      const res = await castVote(poll.id, choice)
      if (!res.ok) {
        setMyOptionId(null)
        setVotes((prev) => {
          const next = new Map(prev)
          next.set(choice, Math.max(0, (next.get(choice) ?? 1) - 1))
          return next
        })
        setError(res.error)
        toast({ message: res.error, tone: 'error' })
        return
      }
      toast({
        message: res.alreadyVoted ? 'You’ve already voted in this poll' : 'Vote counted',
        tone: res.alreadyVoted ? 'default' : 'success',
      })
    })
  }

  const timing = pollTiming(poll.closesAt)

  return (
    <div className="flex flex-col gap-3 rounded-md border border-border bg-muted/40 p-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-sm font-semibold">{poll.question}</p>
        <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          {!poll.isClosed ? (
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-led shadow-led" />
          ) : null}
          {timing}
        </span>
      </div>

      {!showResults ? (
        <>
          <div className={hasImages ? 'grid gap-2 sm:grid-cols-2' : 'flex flex-col gap-2'}>
            {poll.options.map((o, i) => {
              const isSelected = selected === o.id
              const signalDir =
                poll.options.length === 2 ? (i === 0 ? 'left' : 'right') : null
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setSelected(o.id)}
                  aria-pressed={isSelected}
                  className={`flex flex-col overflow-hidden rounded-md border text-left transition-colors ${
                    isSelected
                      ? 'border-primary ring-1 ring-primary shadow-glow-sm'
                      : 'border-border hover:bg-muted'
                  }`}
                >
                  {o.imageUrl ? (
                    <span className="relative block aspect-video w-full bg-muted">
                      <Image src={o.imageUrl} alt={o.label} fill className="object-cover" sizes="320px" />
                    </span>
                  ) : null}
                  <span className="flex items-center gap-2 px-3 py-2 text-sm">
                    <span
                      className={`inline-flex shrink-0 items-center text-[15px] ${
                        isSelected
                          ? 'text-primary [filter:drop-shadow(0_0_6px_currentColor)]'
                          : 'text-muted-foreground/50'
                      } ${isSelected && signalDir ? 'animate-pulse' : ''}`}
                    >
                      {signalDir ? (
                        <SignalIcon dir={signalDir} />
                      ) : (
                        <span
                          className={`inline-block h-3 w-3 rounded-full border ${
                            isSelected ? 'border-primary bg-primary' : 'border-current'
                          }`}
                        />
                      )}
                    </span>
                    {o.label}
                  </span>
                </button>
              )
            })}
          </div>

          {error ? <p className="text-xs text-red-400">{error}</p> : null}

          <button
            type="button"
            onClick={submit}
            disabled={!selected || pending}
            className="inline-flex h-9 items-center justify-center rounded-full bg-gradient-to-b from-primary to-primary-deep px-5 font-display text-xs font-semibold uppercase tracking-[0.03em] text-primary-foreground shadow-glow transition-[filter] hover:brightness-110 disabled:opacity-40"
          >
            {pending ? 'Voting…' : 'Cast your vote'}
          </button>
          <p className="font-mono text-[11px] text-muted-foreground">
            {total} vote{total === 1 ? '' : 's'} so far · one vote per person, and it’s final
          </p>
        </>
      ) : (
        <>
          <div className={hasImages ? 'grid gap-2 sm:grid-cols-2' : 'flex flex-col gap-2'}>
            {poll.options.map((o) => {
              const n = votes.get(o.id) ?? 0
              const pct = total === 0 ? 0 : Math.round((n / total) * 100)
              const mine = o.id === myOptionId
              const top = o.id === leaderId
              const won = poll.isClosed && top
              return (
                <div
                  key={o.id}
                  className={`flex flex-col overflow-hidden rounded-md border ${
                    won
                      ? 'border-led/60'
                      : top
                        ? 'border-primary/40'
                        : mine
                          ? 'border-accent/70'
                          : 'border-border'
                  }`}
                >
                  {o.imageUrl ? (
                    <span className="relative block aspect-video w-full bg-muted">
                      <Image src={o.imageUrl} alt={o.label} fill className="object-cover" sizes="320px" />
                      {won ? (
                        <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-led px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-white">
                          <FlagIcon className="text-[11px]" />
                          Winner
                        </span>
                      ) : top ? (
                        <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">
                          Leading
                        </span>
                      ) : null}
                      {mine ? (
                        <span className="absolute right-2 top-2 rounded-full border border-accent/50 bg-background/90 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-accent">
                          Your vote
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                  <div className="flex flex-col gap-1 px-3 py-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className={won || mine || top ? 'font-medium' : ''}>
                        {o.label}
                        {!o.imageUrl && won ? ' · winner' : ''}
                        {!o.imageUrl && !won && mine ? ' · your vote' : ''}
                        {!o.imageUrl && !won && top ? ' · leading' : ''}
                      </span>
                      <span
                        className={`font-mono font-medium ${won ? 'text-foreground' : 'text-muted-foreground'}`}
                      >
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${
                          won
                            ? 'bg-led'
                            : top
                              ? 'bg-primary'
                              : mine
                                ? 'bg-accent/60'
                                : 'bg-muted-foreground/40'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          {error ? <p className="text-xs text-red-400">{error}</p> : null}
          <p className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            {poll.isClosed ? (
              <FlagIcon className="shrink-0 text-[13px] text-led" />
            ) : voted ? (
              <BrakeIcon className="shrink-0 text-[22px] text-led [filter:drop-shadow(0_0_7px_currentColor)]" />
            ) : null}
            {total} vote{total === 1 ? '' : 's'} ·{' '}
            {poll.isClosed
              ? 'final result'
              : voted
                ? 'your vote is locked in'
                : 'results so far'}
          </p>
        </>
      )}
    </div>
  )
}
