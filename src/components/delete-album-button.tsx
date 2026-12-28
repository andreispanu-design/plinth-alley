'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteAlbum } from '@/app/studio/actions'
import { useToast } from '@/components/ui/toast'
import { HazardIcon } from '@/components/icons'

/** Deletes an album — confirmed via a toast prompt before anything happens. */
export function DeleteAlbumButton({ albumId, redirectTo }: { albumId: string; redirectTo?: string }) {
  const [pending, startTransition] = useTransition()
  const router = useRouter()
  const { confirm, toast } = useToast()

  function onClick() {
    confirm(
      'Delete this album? This can’t be undone.',
      () => {
        startTransition(async () => {
          const res = await deleteAlbum(albumId)
          if (!res.ok) {
            toast({ message: res.error, tone: 'error' })
            return
          }
          toast({ message: 'Album deleted', tone: 'success' })
          if (redirectTo) router.push(redirectTo)
          else router.refresh()
        })
      },
      { label: 'Delete' }
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-label="Delete album"
      className="inline-flex items-center gap-1.5 rounded-full border border-led/50 px-3 py-1.5 text-xs font-medium text-led transition-colors hover:bg-led/10 disabled:opacity-50"
    >
      <HazardIcon />
      Delete
    </button>
  )
}
