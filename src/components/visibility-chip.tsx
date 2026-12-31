import { cn } from '@/lib/utils'
import { PencilIcon, PlinthIcon } from '@/components/visibility-icons'

/** A piece's state at a glance: Private (pencil, only you) or On show (mini plinth, everyone). */
export function VisibilityChip({ onShow, className }: { onShow: boolean; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        onShow ? 'bg-card text-primary-deep ring-1 ring-primary/25' : 'bg-foreground text-background',
        className
      )}
    >
      {onShow ? <PlinthIcon size={13} className="text-foreground" /> : <PencilIcon size={12} />}
      {onShow ? 'On show' : 'Private'}
    </span>
  )
}
