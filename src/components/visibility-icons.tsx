/**
 * Brand state icons, drawn from the illustrations:
 * pencil = Studio / private (still on the workbench),
 * mini plinth = Portfolio / on show (the logo's stepped blocks, blue top lit).
 */
type Props = { size?: number; className?: string }

export function PencilIcon({ size = 14, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path d="M15.5 4.5l4 4L9 19H5v-4L15.5 4.5Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M13 7l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** Lower blocks follow the text colour; the top block is always spotlight blue. */
export function PlinthIcon({ size = 14, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
      <rect x="2" y="16" width="20" height="6" rx="0.5" fill="currentColor" />
      <rect x="6" y="10" width="12" height="6" rx="0.5" fill="currentColor" fillOpacity="0.7" />
      <rect x="9.5" y="3" width="5" height="7" rx="0.5" fill="#2F5BFF" />
    </svg>
  )
}
