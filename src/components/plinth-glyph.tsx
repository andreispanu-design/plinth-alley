/** A compact car silhouette — used as the avatar fallback (echoes the hero outline). */
export function PlinthGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden>
      <path
        fill="currentColor"
        d="M6 41c0-2.6 1.6-4.8 4.2-5.6l6-1.8 6-8.2C29.4 24 31.1 23 33 23h8c2.5 0 4.9 1.1 6.5 3l5.4 6.6 4.9 1.6A6 6 0 0 1 62 40v3.5A2.5 2.5 0 0 1 59.5 46h-3.1a6.5 6.5 0 0 1-12.8 0H22.4a6.5 6.5 0 0 1-12.8 0H8.5A2.5 2.5 0 0 1 6 43.5V41Z"
      />
      <circle cx="16" cy="46" r="3.2" className="fill-background" />
      <circle cx="48" cy="46" r="3.2" className="fill-background" />
    </svg>
  )
}
