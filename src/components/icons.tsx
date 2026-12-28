/**
 * Plinth Alley's small icon set. All stroke `currentColor`, 24 viewBox, sized
 * by the parent's font-size via `1em`.
 */

type IconProps = { className?: string }

const wrap = 'h-[1em] w-[1em]'

function Svg({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${wrap} ${className ?? ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  )
}

/** Warning triangle with a bang — errors and destructive actions. */
export function AlertIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 3.2 22 20H2Z" />
      <path d="M12 10v4.5M12 17.4h.01" />
    </Svg>
  )
}

/** Padlock — private work, and a vote that's locked in. */
export function LockIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Svg>
  )
}

/** Bar chart — marks a poll. */
export function PollIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M5 20V10M12 20V4M19 20v-7" />
    </Svg>
  )
}

/** Trophy — the winning option of a closed poll. */
export function TrophyIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M8 4h8v5a4 4 0 0 1-8 0Z" />
      <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" />
      <path d="M12 13v4M8.5 20h7" />
    </Svg>
  )
}

/** Person with a plus — follow. */
export function FollowIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M19 8v6M16 11h6" />
    </Svg>
  )
}

/** Person with a tick — already following. */
export function FollowingIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="m16 11 2 2 4-4" />
    </Svg>
  )
}

/** Share / export — arrow lifting out of a tray. */
export function ShareIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 15V3" />
      <path d="M7.5 7.5 12 3l4.5 4.5" />
      <path d="M4.5 12v7a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-7" />
    </Svg>
  )
}
