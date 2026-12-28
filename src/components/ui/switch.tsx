import * as React from 'react'
import { cn } from '@/lib/utils'

/** Presentational switch track + thumb. The interactive element (role="switch") wraps it. */
export function Switch({
  checked,
  tone = 'primary',
  className,
}: {
  checked: boolean
  /** Color when on — 'primary' (baby blue, the default) or 'danger' (red LED, for destructive/warning toggles). */
  tone?: 'primary' | 'danger'
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex h-5 w-9 shrink-0 items-center rounded-full border-2 border-transparent transition-colors',
        checked ? (tone === 'danger' ? 'bg-led shadow-led' : 'bg-primary shadow-glow-sm') : 'bg-muted-foreground/30',
        className
      )}
    >
      <span
        className={cn(
          'h-4 w-4 rounded-full bg-background shadow transition-transform',
          checked ? 'translate-x-4' : 'translate-x-0'
        )}
      />
    </span>
  )
}
