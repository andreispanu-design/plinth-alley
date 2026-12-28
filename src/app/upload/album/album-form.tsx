'use client'

import { useActionState, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { Button } from '@/components/ui/button'
import { FormError } from '@/components/form-error'
import { WorksEditor } from '@/components/works-editor'
import { createAlbum, type UploadState } from '../actions'
import type { AlbumLayout } from '@/types'

const initialState: UploadState = { error: null }

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={disabled || pending} className="w-full">
      {pending ? 'Saving…' : 'Save to Studio'}
    </Button>
  )
}

const inputClass =
  'w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary'

export function AlbumForm() {
  const [state, formAction] = useActionState(createAlbum, initialState)
  const [images, setImages] = useState<string[]>([])
  const [layout, setLayout] = useState<AlbumLayout>('slider')

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Renders</span>
          <p className="text-xs text-muted-foreground">
            Add as many angles as you like — one is fine too. The first is the cover, reorder with
            the arrows.
          </p>

          <WorksEditor images={images} onChange={setImages} />
          <input type="hidden" name="imagesJson" value={JSON.stringify(images)} />
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="title" className="text-sm font-medium">Title</label>
            <input id="title" name="title" required minLength={3} maxLength={120}
              placeholder="e.g. Golf Mk9 — sharp fascia study" className={inputClass} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="description" className="text-sm font-medium">
              Description <span className="text-muted-foreground">(optional)</span>
            </label>
            <textarea id="description" name="description" rows={3} maxLength={600}
              placeholder="What were you exploring?" className={inputClass} />
          </div>

          {images.length > 1 ? (
            <fieldset className="flex gap-2">
              <legend className="mb-1 w-full text-sm font-medium">Display</legend>
              {(['slider', 'grid'] as AlbumLayout[]).map((opt) => (
                <label key={opt} className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-xs font-medium capitalize transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                  <input type="radio" name="layout" value={opt} checked={layout === opt} onChange={() => setLayout(opt)} className="sr-only" />
                  {opt}
                </label>
              ))}
            </fieldset>
          ) : (
            <input type="hidden" name="layout" value={layout} />
          )}
        </div>
      </div>

      <p className="-mt-1 text-xs text-muted-foreground">
        Saves privately to your Studio. Publish it to your portfolio from there whenever you’re ready.
      </p>

      <FormError message={state.error} />
      <SubmitButton disabled={images.length === 0} />
    </form>
  )
}
