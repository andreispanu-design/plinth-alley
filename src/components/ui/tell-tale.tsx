import * as React from 'react'
import { cn } from '@/lib/utils'

type Tone = 'neutral' | 'lit' | 'danger'

const sizes = {
  sm: 'h-7 w-7 text-[15px]',
  md: 'h-9 w-9 text-[17px]',
}

const tones: Record<Tone, string> = {
  neutral: 'border-border text-muted-foreground hover:border-primary/60 hover:text-primary',
  lit: 'border-primary/50 text-primary shadow-glow-sm',
  danger: 'border-led/60 text-led shadow-led',
}

/**
 * A dashboard tell-tale: an icon housed in a round lamp. Neutral at rest,
 * `lit` when the thing it controls is active, `danger` when armed.
 */
export const TellTale = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone; size?: keyof typeof sizes }
>(({ tone = 'neutral', size = 'md', className, children, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    className={cn(
      'inline-flex shrink-0 items-center justify-center rounded-full border bg-transparent transition-[color,border-color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50',
      sizes[size],
      tones[tone],
      className
    )}
    {...props}
  >
    {children}
  </button>
))
TellTale.displayName = 'TellTale'
