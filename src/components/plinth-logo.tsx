import { cn } from '@/lib/utils'

/**
 * Plinth Alley mark — three stepped blocks (a plinth), the top one in the
 * spotlight blue. Colours are the branding canvas's palette A: charcoal steps
 * on light surfaces, cream/stone steps on the charcoal footer.
 */
export function PlinthLogo({
  className,
  tone = 'light',
}: {
  className?: string
  tone?: 'light' | 'dark'
}) {
  const [base, middle] = tone === 'dark' ? ['#F7F5F0', '#C9C1B3'] : ['#1B1816', '#3A352F']
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <rect x="22" y="78" width="76" height="26" fill={base} />
      <rect x="36" y="52" width="48" height="26" fill={middle} />
      <rect x="50" y="26" width="20" height="26" fill="#2F5BFF" />
    </svg>
  )
}

/** Logo + lowercase "plinth alley" wordmark, as on the canvas. */
export function PlinthWordmark({
  className,
  tone = 'light',
  size = 'md',
}: {
  className?: string
  tone?: 'light' | 'dark'
  size?: 'sm' | 'md'
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <PlinthLogo tone={tone} className={size === 'sm' ? 'h-6 w-6' : 'h-9 w-9'} />
      <span
        className={cn(
          'font-display font-extrabold lowercase tracking-[-0.02em]',
          size === 'sm' ? 'text-base' : 'text-2xl',
          tone === 'dark' ? 'text-[#F7F5F0]' : 'text-foreground'
        )}
      >
        plinth alley
      </span>
    </span>
  )
}
