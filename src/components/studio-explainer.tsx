'use client'

import { useEffect, useState } from 'react'
import { StudioIllustration, PortfolioIllustration } from '@/components/space-illustrations'

const KEY = 'pa:studio-explainer-dismissed'

function Arrow() {
  return (
    <svg width="28" height="14" viewBox="0 0 28 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="hidden shrink-0 text-muted-foreground sm:block">
      <path d="M2 7h22M18 2l6 5-6 5" />
    </svg>
  )
}

function ShowSwitch() {
  return (
    <div aria-hidden className="flex h-[88px] items-center justify-center">
      <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-2 text-xs font-medium shadow-sm ring-1 ring-border">
        <span className="relative inline-flex h-5 w-9 items-center rounded-full bg-primary">
          <span className="absolute right-0.5 h-4 w-4 rounded-full bg-white" />
        </span>
        Show in portfolio
      </span>
    </div>
  )
}

/** First-visit "how the Studio and portfolio fit together". Dismissed for good via localStorage. */
export function StudioExplainer() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    try {
      setOpen(localStorage.getItem(KEY) !== '1')
    } catch {
      setOpen(true)
    }
  }, [])
  if (!open) return null

  function dismiss() {
    setOpen(false)
    try {
      localStorage.setItem(KEY, '1')
    } catch {}
  }

  const steps = [
    { art: <StudioIllustration className="h-[88px] w-auto" />, title: 'Upload to your Studio', body: 'Every piece starts here, private. Only you can see it.' },
    { art: <ShowSwitch />, title: 'Put it on show', body: 'Flip “Show in portfolio” on a piece when it’s ready.' },
    { art: <PortfolioIllustration className="h-[88px] w-auto" />, title: 'It’s in your portfolio', body: 'Your public gallery — and the feed, where people can follow and react.' },
  ]

  return (
    <section aria-labelledby="explainer-title" className="relative rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id="explainer-title" className="text-lg tracking-[-0.02em]">How your Studio and portfolio fit together</h2>
        <button type="button" onClick={dismiss} className="shrink-0 rounded-md px-2 py-1 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
          Got it
        </button>
      </div>
      <ol className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-3">
        {steps.map((s, i) => (
          <li key={s.title} className="contents">
            {i > 0 ? <Arrow /> : null}
            <div className="flex flex-1 items-center gap-4 sm:flex-col sm:items-start sm:gap-2">
              <div className="w-28 shrink-0 sm:w-auto">{s.art}</div>
              <div>
                <p className="text-sm font-semibold">
                  <span className="mr-1.5 text-muted-foreground">{i + 1}.</span>
                  {s.title}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">{s.body}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
