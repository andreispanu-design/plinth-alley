'use client'

import { useState, useTransition, type ReactNode } from 'react'
import { SignInButton } from '@clerk/nextjs'
import { toggleAlbumReaction, togglePollReaction } from '@/app/actions'
import type { ReactionKind, ReactionSummary } from '@/types'

const KINDS: { kind: ReactionKind; label: string; icon: ReactNode }[] = [
  {
    kind: 'like',
    label: 'Nice work',
    icon: (
      <path d="M7 10v11M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h3l4.34-8.68A1.5 1.5 0 0 1 15 3z" />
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
    kind: 'fire',
    label: 'Fire',
    icon: (
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5Z" />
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
