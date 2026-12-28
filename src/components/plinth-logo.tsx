/**
 * Plinth Alley mark — three stepped blocks (a plinth), the top one in the
 * spotlight blue. Lower steps follow `currentColor` so the mark works on any
 * surface until the theme is finalised.
 */
export function PlinthLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <rect x="22" y="78" width="76" height="26" fill="currentColor" />
      <rect x="36" y="52" width="48" height="26" fill="currentColor" opacity={0.7} />
      <rect x="50" y="26" width="20" height="26" fill="#2F5BFF" />
    </svg>
  )
}
