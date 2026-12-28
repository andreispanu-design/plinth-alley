/**
 * Dashboard tell-tale icons — a shared automotive language for the UI.
 * All stroke `currentColor`, 24 viewBox, sized by the parent's font-size via `1em`.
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

/** High-beam: lamp bulging right with three beams. */
export function HeadlightIcon({ on, className }: IconProps & { on?: boolean }) {
  return (
    <Svg className={className}>
      <path d="M13 4a8 8 0 0 1 0 16Z" fill={on ? 'currentColor' : 'none'} />
      <path d="M10 7H3M10 12H2M10 17H4" />
    </Svg>
  )
}

/** Hazard / warning: triangle with a bang. Also used for error notices. */
export function HazardIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 3.2 22 20H2Z" />
      <path d="M12 10v4.5M12 17.4h.01" />
    </Svg>
  )
}

/** Ignition key — "only you have the key" (private posts). */
export function KeyIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="8" cy="12" r="4" />
      <path d="M12 12h9M18 12v3M21 12v2" />
    </Svg>
  )
}

/** Wrench — the Studio, your workshop. */
export function WrenchIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M14.5 5.5a4 4 0 0 0-5.2 5.2l-5.6 5.6 2 2 5.6-5.6a4 4 0 0 0 5.2-5.2l-2.4 2.4-2.2-2.2z" />
    </Svg>
  )
}

/** Chequered flag — a poll that's finished, on the winning option. */
export function FlagIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M5 3v18" />
      <path d="M5 4h14v10H5z" />
      <path
        fill="currentColor"
        stroke="none"
        d="M5 4h4.7v3.3H5zM14.3 4H19v3.3h-4.7zM9.7 7.3h4.6v3.4H9.7zM5 10.7h4.7V14H5zM14.3 10.7H19V14h-4.7z"
      />
    </Svg>
  )
}

/** Parking brake — "(P)". Your vote is set and won't move. */
export function BrakeIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="7" />
      <path d="M10.2 16V8h2.6a2.4 2.4 0 0 1 0 4.8h-2.6" />
      <path d="M4 8a7 7 0 0 0 0 8M20 8a7 7 0 0 1 0 8" />
    </Svg>
  )
}

/** Turn signal — the solid filled arrow from the instrument cluster. */
export function SignalIcon({ dir, className }: IconProps & { dir: 'left' | 'right' }) {
  return (
    <Svg className={className}>
      <path
        fill="currentColor"
        strokeWidth="1.5"
        d={
          dir === 'left'
            ? 'M20 9.4H12V4.8L4 12l8 7.2v-4.6h8Z'
            : 'M4 9.4h8V4.8L20 12l-8 7.2v-4.6H4Z'
        }
      />
    </Svg>
  )
}

/** Share / export — arrow lifting out of a tray. The plain, unambiguous glyph. */
export function ShareIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 15V3" />
      <path d="M7.5 7.5 12 3l4.5 4.5" />
      <path d="M4.5 12v7a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-7" />
    </Svg>
  )
}

/** Side-profile car — a finished design (e.g. one headed for the portfolio). */
export function CarIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 13h16M6.6 13l1.9-4.1A2 2 0 0 1 10.3 7.7h3.4a2 2 0 0 1 1.8 1.2L17.4 13M5 13v3.4M19 13v3.4" />
      <circle cx="8.5" cy="16.6" r="2" />
      <circle cx="15.5" cy="16.6" r="2" />
    </Svg>
  )
}

/** Both turn signals — the direction-indicators / hazards tell-tale. */
export function SignalsIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path fill="currentColor" strokeWidth="1.2" d="M1 12 L6 5.5 V8.8 H9.5 V15.2 H6 V18.5 Z" />
      <path fill="currentColor" strokeWidth="1.2" d="M23 12 L18 5.5 V8.8 H14.5 V15.2 H18 V18.5 Z" />
    </Svg>
  )
}
