'use client'

import { useState, useTransition, type ReactNode } from 'react'
import { SignInButton } from '@clerk/nextjs'
import { toggleAlbumReaction, togglePollReaction } from '@/app/actions'
import type { ReactionKind, ReactionSummary } from '@/types'

const KINDS: { kind: ReactionKind; label: string; icon: ReactNode }[] = [
  {
    kind: 'like',
    label: 'Nicely done',
    // paintbrush
    icon: (
      <>
        <path d="M18.4 2.6a2.1 2.1 0 0 1 3 3L12 15l-3-3Z" />
        <path d="M9 12c-2.5 0-4 1.8-4 4 0 1.6-.8 2.8-2.5 3.6C4 21 5.6 21.5 7.5 21.5c3 0 4.5-2.2 4.5-4.5Z" />
      </>
    ),
  },
  {
    kind: 'love',
    label: 'Love it',
    icon: (
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    ),
  },
  {
    // stored as 'fire' in the database; shown as "Stunning" with sparkles
    kind: 'fire',
    label: 'Stunning',
    icon: (
      <>
        <path d="M11 3 12.8 8.2 18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8Z" />
        <path d="M18.5 15.5 19.3 17.7 21.5 18.5 19.3 19.3 18.5 21.5 17.7 19.3 15.5 18.5 17.7 17.7Z" />
      </>
    ),
  },
]

function Icon({ children, filled }: { children: ReactNode; filled: boolean }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  )
}

export function ReactionBar({
  target,
  summary,
  canReact,
}: {
  target: { kind: 'album' | 'poll'; id: string }
  summary: ReactionSummary
  canReact: boolean
}) {
  const [counts, setCounts] = useState(summary.counts)
  const [mine, setMine] = useState<Set<ReactionKind>>(() => new Set(summary.mine))
  const [, startTransition] = useTransition()

  function toggle(kind: ReactionKind) {
    const wasActive = mine.has(kind)

    setMine((prev) => {
      const next = new Set(prev)
      if (wasActive) next.delete(kind)
      else next.add(kind)
      return next
    })
    setCounts((prev) => ({ ...prev, [kind]: Math.max(0, prev[kind] + (wasActive ? -1 : 1)) }))

    startTransition(async () => {
      const res =
        target.kind === 'album'
          ? await toggleAlbumReaction(target.id, kind)
          : await togglePollReaction(target.id, kind)
      if (!res.ok) {
        // roll back
        setMine((prev) => {
          const next = new Set(prev)
          if (wasActive) next.add(kind)
          else next.delete(kind)
          return next
        })
        setCounts((prev) => ({ ...prev, [kind]: Math.max(0, prev[kind] + (wasActive ? 1 : -1)) }))
        return
      }
      // reconcile with the server's truth
      setMine((prev) => {
        const next = new Set(prev)
        if (res.active) next.add(kind)
        else next.delete(kind)
        return next
      })
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {KINDS.map(({ kind, label, icon }) => {
        const active = mine.has(kind)
        const count = counts[kind]
        const pill = (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              active
                ? 'border-primary/30 bg-primary/10 text-primary'
                : 'border-border text-muted-foreground'
            } ${canReact ? 'hover:bg-muted' : ''}`}
          >
            <Icon filled={active}>{icon}</Icon>
            {count > 0 ? <span className="font-mono font-medium">{count}</span> : null}
          </span>
        )

        if (!canReact) {
          return (
            <SignInButton key={kind} mode="modal">
              <button type="button" aria-label={`${label} — sign in to react`}>
                {pill}
              </button>
            </SignInButton>
          )
        }

        return (
          <button
            key={kind}
            type="button"
            onClick={() => toggle(kind)}
            aria-pressed={active}
            aria-label={label}
            title={label}
          >
            {pill}
          </button>
        )
      })}
    </div>
  )
}
