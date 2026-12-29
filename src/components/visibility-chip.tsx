import { cn } from '@/lib/utils'

/** A piece's state at a glance: Private (lock, only you) or On show (blue spotlight dot). */
export function VisibilityChip({ onShow, className }: { onShow: boolean; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        onShow ? 'bg-card text-primary-deep ring-1 ring-primary/25' : 'bg-foreground text-background',
        className
      )}
    >
      {onShow ? (
        <span aria-hidden className="h-2 w-2 rounded-full bg-primary" />
      ) : (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
      )}
      {onShow ? 'On show' : 'Private'}
    </span>
  )
}
