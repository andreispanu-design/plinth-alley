'use client'

import { useActionState, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FormError } from '@/components/form-error'
import { MAX_LINK_LABEL, MAX_PROFILE_LINKS } from '@/lib/links'
import type { Profile } from '@/types'
import { updateProfile, type ProfileFormState } from './actions'

const initialState: ProfileFormState = { error: null, saved: false }

const inputClass =
  'w-full rounded-[10px] border border-border bg-background px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-1 focus:ring-primary'

type Row = { key: number; label: string; url: string }

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending} className="sm:self-start">
      {pending ? 'Saving…' : 'Save profile'}
    </Button>
  )
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction] = useActionState(updateProfile, initialState)
  const [open, setOpen] = useState(profile.commissionsOpen)
  const [rows, setRows] = useState<Row[]>(() =>
    profile.links.length > 0
      ? profile.links.map((l, i) => ({ key: i, label: l.label, url: l.url }))
      : [{ key: 0, label: '', url: '' }]
  )
  const [nextKey, setNextKey] = useState(rows.length)

  function update(key: number, patch: Partial<Row>) {
    setRows((cur) => cur.map((r) => (r.key === key ? { ...r, ...patch } : r)))
  }

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col gap-5 p-5 sm:p-6">
          <h2 className="text-lg tracking-[-0.02em]">About you</h2>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="bio" className="text-sm font-medium">
              One-line bio <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input id="bio" name="bio" maxLength={160} defaultValue={profile.bio ?? ''}
              placeholder="e.g. Painter · oils and charcoal · Lisbon" className={inputClass} />
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-5">
            <label className="flex cursor-pointer items-start gap-3">
              <input type="checkbox" name="commissionsOpen" checked={open} onChange={(e) => setOpen(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[#2F5BFF]" />
              <span>
                <span className="block text-sm font-medium">Open for commissions</span>
                <span className="block text-sm text-muted-foreground">
                  Shows a badge on your portfolio and under every piece you post.
                </span>
              </span>
            </label>
            {open ? (
              <div className="flex flex-col gap-1.5 pl-8">
                <label htmlFor="commissionsUrl" className="text-sm font-medium">
                  Where to commission you <span className="font-normal text-muted-foreground">(optional)</span>
                </label>
                <input id="commissionsUrl" name="commissionsUrl" inputMode="url" defaultValue={profile.commissionsUrl ?? ''}
                  placeholder="e.g. vgen.co/yourname" className={inputClass} />
              </div>
            ) : (
              <input type="hidden" name="commissionsUrl" value={profile.commissionsUrl ?? ''} />
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:p-6">
          <div>
            <h2 className="text-lg tracking-[-0.02em]">Links</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your website, shop or socials — up to {MAX_PROFILE_LINKS}. They appear on your portfolio and under your pieces.
            </p>
          </div>
          <ul className="flex flex-col gap-3">
            {rows.map((row, i) => (
              <li key={row.key} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
                <input name="linkLabel" aria-label={`Link ${i + 1} label`} maxLength={MAX_LINK_LABEL} value={row.label}
                  onChange={(e) => update(row.key, { label: e.target.value })} placeholder="Label, e.g. Instagram" className={inputClass} />
                <input name="linkUrl" aria-label={`Link ${i + 1} address`} inputMode="url" value={row.url}
                  onChange={(e) => update(row.key, { url: e.target.value })} placeholder="instagram.com/yourname" className={inputClass} />
                <Button type="button" variant="ghost" size="sm" className="h-11 justify-self-start text-muted-foreground"
                  onClick={() => setRows((cur) => (cur.length > 1 ? cur.filter((r) => r.key !== row.key) : [{ key: row.key, label: '', url: '' }]))}>
                  Remove
                </Button>
              </li>
            ))}
          </ul>
          {rows.length < MAX_PROFILE_LINKS ? (
            <Button type="button" variant="outline" size="sm" className="self-start"
              onClick={() => { setRows((cur) => [...cur, { key: nextKey, label: '', url: '' }]); setNextKey((k) => k + 1) }}>
              Add a link
            </Button>
          ) : null}
        </CardContent>
      </Card>

      <FormError message={state.error} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SubmitButton />
        {state.saved && !state.error ? (
          <p role="status" className="text-sm text-muted-foreground">Saved.</p>
        ) : null}
      </div>
    </form>
  )
}
