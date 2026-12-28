'use client'

import { useActionState, useRef, useState } from 'react'
import { useFormStatus } from 'react-dom'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { FormError } from '@/components/form-error'
import { createPoll, type UploadState } from '../actions'

const initialState: UploadState = { error: null }
const ACCEPT = 'image/png,image/jpeg,image/webp'
const MAX_BYTES = 5 * 1024 * 1024

function ImagePicker({
  url,
  onChange,
  label = 'Click to choose a PNG, JPG or WEBP · max 5MB',
}: {
  url: string
  onChange: (url: string) => void
  label?: string
}) {
  const [preview, setPreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)

    if (!ACCEPT.split(',').includes(file.type)) return setError('Use a PNG, JPG or WEBP.')
    if (file.size > MAX_BYTES) return setError('That file is over 5MB.')

    setPreview(URL.createObjectURL(file))
    setUploading(true)
    onChange('')
    try {
      const body = new FormData()
      body.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body })
      const data = (await res.json()) as { url?: string; error?: string }
      if (!res.ok || !data.url) return setError(data.error ?? 'Upload failed.')
      onChange(data.url)
    } catch {
      setError('Upload failed. Check your connection.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <input ref={inputRef} type="file" accept={ACCEPT} onChange={handleFile} className="hidden" />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-md border border-dashed border-border bg-muted px-3 text-center text-sm text-muted-foreground transition-colors hover:bg-muted/70"
      >
        {preview ? (
          <Image src={preview} alt="Preview" fill className="object-cover" sizes="480px" unoptimized />
        ) : (
          <span>{label}</span>
        )}
        {uploading ? (
          <span className="absolute inset-0 flex items-center justify-center bg-background/70 text-xs font-medium">
            Uploading…
          </span>
        ) : null}
      </button>
      {url ? <p className="text-xs text-green-600">Image uploaded.</p> : null}
      {error ? <p className="text-xs text-led">{error}</p> : null}
    </div>
  )
}

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={disabled || pending} className="w-full">
      {pending ? 'Saving…' : 'Save poll to Studio'}
    </Button>
  )
}

const inputClass =
  'w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary'

type Option = { label: string; imageUrl: string }
const emptyOption: Option = { label: '', imageUrl: '' }

export function PollForm() {
  const [state, formAction] = useActionState(createPoll, initialState)
  const [options, setOptions] = useState<Option[]>([{ ...emptyOption }, { ...emptyOption }])

  function update(i: number, patch: Partial<Option>) {
    setOptions((prev) => prev.map((o, idx) => (idx === i ? { ...o, ...patch } : o)))
  }
  function add() {
    setOptions((prev) => (prev.length < 4 ? [...prev, { ...emptyOption }] : prev))
  }
  function remove(i: number) {
    setOptions((prev) => (prev.length > 2 ? prev.filter((_, idx) => idx !== i) : prev))
  }

  const ready = options.length >= 2 && options.every((o) => o.imageUrl && o.label.trim().length > 0)

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="question" className="text-sm font-medium">Poll question</label>
        <input id="question" name="question" required minLength={5} maxLength={160}
          placeholder="e.g. Which palette should I take to the final canvas?" className={inputClass} />
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">Options ({options.length}/4)</span>
        <div className="grid gap-3 sm:grid-cols-2">
          {options.map((o, i) => (
            <div key={i} className="flex flex-col gap-2 rounded-md border border-border p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Option {i + 1}</span>
                {options.length > 2 ? (
                  <button type="button" onClick={() => remove(i)} className="text-xs text-muted-foreground hover:text-foreground">
                    Remove
                  </button>
                ) : null}
              </div>
              <ImagePicker url={o.imageUrl} onChange={(url) => update(i, { imageUrl: url })} label="Choose this option’s image" />
              <input
                value={o.label}
                onChange={(e) => update(i, { label: e.target.value })}
                maxLength={60}
                placeholder="Short label — e.g. Warm ochres"
                className={inputClass}
              />
            </div>
          ))}
        </div>
        {options.length < 4 ? (
          <button type="button" onClick={add} className="self-start text-sm font-medium text-primary hover:underline">
            + Add option
          </button>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="poll-description" className="text-sm font-medium">
          Context <span className="text-muted-foreground">(optional)</span>
        </label>
        <textarea id="poll-description" name="description" rows={3} maxLength={600}
          placeholder="What’s the same across both, what changes?" className={inputClass} />
      </div>

      <p className="-mt-1 text-xs text-muted-foreground">
        Saves privately to your Studio — nobody can vote until you publish it to your portfolio
        from there.
      </p>

      <input type="hidden" name="optionsJson" value={JSON.stringify(options)} />
      <FormError message={state.error} />
      <SubmitButton disabled={!ready} />
    </form>
  )
}
