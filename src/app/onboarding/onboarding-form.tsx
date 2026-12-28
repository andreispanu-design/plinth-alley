'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { Button } from '@/components/ui/button'
import { FormError } from '@/components/form-error'
import { createProfile, type OnboardingState } from './actions'

const initialState: OnboardingState = { error: null }

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? 'Creating…' : 'Enter Plinth Alley'}
    </Button>
  )
}

export function OnboardingForm() {
  const [state, formAction] = useActionState(createProfile, initialState)

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="username" className="text-sm font-medium">
          Username
        </label>
        <div className="flex items-center rounded-md border border-border bg-background focus-within:ring-1 focus-within:ring-primary">
          <span className="pl-3 text-sm text-muted-foreground">@</span>
          <input
            id="username"
            name="username"
            required
            autoFocus
            autoComplete="off"
            spellCheck={false}
            pattern="[a-zA-Z][a-zA-Z0-9_]{2,19}"
            placeholder="yourname"
            className="w-full bg-transparent px-1.5 py-2 text-sm outline-none"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          3–20 characters. Letters, numbers and underscores. This is how you appear on every post and vote.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="bio" className="text-sm font-medium">
          One-line bio <span className="text-muted-foreground">(optional)</span>
        </label>
        <input
          id="bio"
          name="bio"
          maxLength={160}
          autoComplete="off"
          placeholder="e.g. Concept artist · Blender · trucks mostly"
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      <FormError message={state.error} />

      <SubmitButton />
    </form>
  )
}
