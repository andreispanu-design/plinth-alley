'use client'

import { useState, useTransition } from 'react'
import { setPollVisibility } from '@/app/studio/actions'
import { DeletePollButton } from '@/components/delete-poll-button'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/components/ui/toast'
import type { Visibility } from '@/types'

/** Owner-only controls shown on a poll's own page: visibility + delete. */
export function PollOwnerControls({
  pollId,
  initialVisibility,
  redirectOnDelete,
}: {
  pollId: string
  initialVisibility: Visibility
  redirectOnDelete: string
}) {
  const [visibility, setVisibility] = useState(initialVisibility)
  const [pending, startTransition] = useTransition()
  const { toast } = useToast()

  const onShowcase = visibility === 'showcase'

  function toggle() {
    const next: Visibility = onShowcase ? 'private' : 'showcase'
    setVisibility(next)
    startTransition(async () => {
      const res = await setPollVisibility(pollId, next)
      if (!res.ok) {
        setVisibility(onShowcase ? 'showcase' : 'private')
        toast({ message: res.error, tone: 'error' })
        return
      }
      toast({
        message: next === 'showcase' ? 'Added to your portfolio' : 'Moved back to the studio',
        tone: 'success',
      })
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        role="switch"
        aria-checked={onShowcase}
        className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
      >
        <Switch checked={onShowcase} />
        {onShowcase ? 'In portfolio' : 'In studio'}
      </button>
      <DeletePollButton pollId={pollId} redirectTo={redirectOnDelete} />
    </div>
  )
}
