import * as React from 'react'
import { cn } from '@/lib/utils'

type Tone = 'neutral' | 'active' | 'danger'

const sizes = {
  sm: 'h-7 w-7 text-[15px]',
  md: 'h-9 w-9 text-[17px]',
}

const tones: Record<Tone, string> = {
  neutral: 'border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground',
  active: 'border-primary/40 bg-primary/10 text-primary-deep',
  danger: 'border-led/50 bg-card text-led',
}

/** A round, bordered icon-only button. Neutral at rest, `active` when its thing is on. */
export const IconButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone; size?: keyof typeof sizes }
>(({ tone = 'neutral', size = 'md', className, children, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    className={cn(
      'inline-flex shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50',
      sizes[size],
      tones[tone],
      className
    )}
    {...props}
  >
    {children}
  </button>
))
IconButton.displayName = 'IconButton'
