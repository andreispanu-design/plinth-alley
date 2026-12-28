'use client'

import { useActionState, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FormError } from '@/components/form-error'
import { WorksEditor } from '@/components/works-editor'
import { CategoryPicker } from '@/components/category-picker'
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
  'w-full rounded-[10px] border border-border bg-background px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-1 focus:ring-primary'

export function AlbumForm() {
  const [state, formAction] = useActionState(createAlbum, initialState)
  const [images, setImages] = useState<string[]>([])
  const [layout, setLayout] = useState<AlbumLayout>('slider')

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-2">
      <Card className="flex flex-col">
        <CardContent className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
          <div>
            <h2 className="text-lg tracking-[-0.02em]">Images</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              One is fine, or add a whole series. The first image is the cover — reorder with the arrows.
            </p>
          </div>
          <WorksEditor images={images} onChange={setImages} fillEmpty />
          <input type="hidden" name="imagesJson" value={JSON.stringify(images)} />
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardContent className="flex flex-1 flex-col gap-5 p-5 sm:p-6">
          <h2 className="text-lg tracking-[-0.02em]">Details</h2>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="title" className="text-sm font-medium">Title</label>
            <input id="title" name="title" required minLength={3} maxLength={120}
              placeholder="e.g. Harbour at dusk — oil study" className={inputClass} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="description" className="text-sm font-medium">
              Description <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <textarea id="description" name="description" rows={4} maxLength={600}
              placeholder="What were you exploring?" className={inputClass} />
          </div>

          <CategoryPicker />

          {images.length > 1 ? (
            <fieldset className="flex gap-2">
              <legend className="mb-1.5 w-full text-sm font-medium">Display</legend>
              {(['slider', 'grid'] as AlbumLayout[]).map((opt) => (
                <label key={opt} className="flex h-10 flex-1 cursor-pointer items-center justify-center rounded-[10px] border border-border text-sm capitalize transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:checked]:font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
                  <input type="radio" name="layout" value={opt} checked={layout === opt} onChange={() => setLayout(opt)} className="sr-only" />
                  {opt}
                </label>
              ))}
            </fieldset>
          ) : (
            <input type="hidden" name="layout" value={layout} />
          )}

          <FormError message={state.error} />
          <div className="mt-auto flex flex-col gap-2 border-t border-border pt-5">
            <SubmitButton disabled={images.length === 0} />
            <p className="text-xs text-muted-foreground">
              {images.length === 0
                ? 'Add at least one image to save.'
                : 'Saves privately to your Studio. Put it on show from there when you’re ready.'}
            </p>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}
