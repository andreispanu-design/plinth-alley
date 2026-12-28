'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateAlbumImages } from '@/app/studio/actions'
import { WorksEditor } from '@/components/works-editor'
import { useToast } from '@/components/ui/toast'

/** Owner-only: add, reorder or remove an existing album's renders — every change saves immediately. */
export function EditAlbumImages({ albumId, initialImages }: { albumId: string; initialImages: string[] }) {
  const [images, setImages] = useState(initialImages)
  const [pending, startTransition] = useTransition()
  const router = useRouter()
  const { toast, confirm } = useToast()

  function persist(next: string[], successMessage: string) {
    const prev = images
    setImages(next)
    startTransition(async () => {
      const res = await updateAlbumImages(albumId, next)
      if (!res.ok) {
        setImages(prev)
        toast({ message: res.error, tone: 'error' })
        return
      }
      toast({ message: successMessage, tone: 'success' })
      router.refresh()
    })
  }

  function requestRemove(index: number) {
    if (images.length <= 1) {
      toast({ message: 'An album needs at least one render — delete the whole album instead.', tone: 'error' })
      return
    }
    confirm('Remove this render?', () => persist(images.filter((_, i) => i !== index), 'Render removed'), {
      label: 'Remove',
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">Renders</span>
      <WorksEditor
        images={images}
        onChange={(next) => persist(next, next.length > images.length ? 'Render added' : 'Order updated')}
        onRemove={requestRemove}
        disabled={pending}
      />
    </div>
  )
}
