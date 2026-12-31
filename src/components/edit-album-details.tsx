'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateAlbumDetails } from '@/app/studio/actions'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { PencilIcon } from '@/components/visibility-icons'

const inputClass =
  'w-full rounded-[10px] border border-border bg-background px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-1 focus:ring-primary'

/** Owner-only: edit a published album's title and description in place. */
export function EditAlbumDetails({
  albumId,
  initialTitle,
  initialDescription,
}: {
  albumId: string
  initialTitle: string
  initialDescription: string | null
}) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState(initialTitle)
  const [description, setDescription] = useState(initialDescription ?? '')
  const [pending, start] = useTransition()
  const { toast } = useToast()
  const router = useRouter()

  function cancel() {
    setTitle(initialTitle)
    setDescription(initialDescription ?? '')
    setOpen(false)
  }

  function save(e: React.FormEvent) {
    e.preventDefault()
    start(async () => {
      const res = await updateAlbumDetails(albumId, { title, description })
      if (!res.ok) {
        toast({ message: res.error, tone: 'error' })
        return
      }
      toast({ message: 'Details saved', tone: 'success' })
      setOpen(false)
      router.refresh()
    })
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <PencilIcon size={13} />
        Edit details
      </button>
    )
  }

  return (
    <form onSubmit={save} className="flex w-full flex-col gap-4 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="edit-title" className="text-sm font-medium">Title</label>
        <input
          id="edit-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          minLength={3}
          maxLength={120}
          autoFocus
          className={inputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="edit-description" className="text-sm font-medium">
          Description <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id="edit-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          maxLength={600}
          placeholder="What were you exploring?"
          className={inputClass}
        />
        <span className="self-end text-[11px] tabular-nums text-muted-foreground">{description.length}/600</span>
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? 'Saving…' : 'Save'}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={cancel} disabled={pending}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
