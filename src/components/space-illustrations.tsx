/**
 * Spot illustrations for the two "spaces", drawn from the logo's three blocks
 * (palette A). Decorative only — the text beside them carries the meaning.
 *
 * Studio: the blocks laid out on a workbench under a desk lamp; the blue top
 * block is still a dashed sketch. Work in progress, private.
 * Portfolio: the same blocks stacked into the finished plinth under a blue
 * spotlight. On show, public.
 */

const C = {
  charcoal: '#1B1816',
  stone: '#3A352F',
  blue: '#2F5BFF',
  border: '#E6E2DA',
  sand: '#C9C1B3',
  glow: '#EFE8DB',
}

export function StudioIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 160" className={className} aria-hidden focusable="false">
      {/* floor */}
      <line x1="0" y1="152" x2="240" y2="152" stroke={C.border} strokeWidth="2" />

      {/* lamp light, falling on the sketch */}
      <polygon points="161.4,66 180.4,72.4 188,110 136,110" fill={C.glow} />

      {/* bench */}
      <rect x="30" y="118" width="8" height="34" fill={C.stone} />
      <rect x="202" y="118" width="8" height="34" fill={C.stone} />
      <rect x="16" y="110" width="208" height="8" fill={C.charcoal} />

      {/* the pieces, not yet stacked; the top one is still a sketch */}
      <rect x="26" y="86" width="60" height="24" fill={C.charcoal} />
      <rect x="94" y="86" width="40" height="24" fill={C.stone} />
      <rect x="152" y="87" width="18" height="22" fill="none" stroke={C.blue} strokeWidth="2" strokeDasharray="4 3" />

      {/* pencil, pointing at the sketch */}
      <rect x="180" y="104" width="18" height="5" fill={C.sand} />
      <polygon points="180,104 180,109 174,106.5" fill={C.charcoal} />

      {/* desk lamp */}
      <rect x="203" y="105" width="18" height="5" fill={C.charcoal} />
      <path d="M212 105 L200 70 L176 54" fill="none" stroke={C.stone} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="200" cy="70" r="3.5" fill={C.charcoal} />
      <polygon points="172.2,52.7 179.8,55.3 180.4,72.4 161.4,66" fill={C.charcoal} />
    </svg>
  )
}

export function PortfolioIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 160" className={className} aria-hidden focusable="false">
      {/* spotlight */}
      <line x1="120" y1="0" x2="120" y2="8" stroke={C.charcoal} strokeWidth="2" />
      <polygon points="113,18 127,18 180,140 60,140" fill={C.blue} opacity="0.1" />
      <rect x="111" y="8" width="18" height="11" fill={C.charcoal} />

      {/* floor + pool of light */}
      <line x1="0" y1="140" x2="240" y2="140" stroke={C.border} strokeWidth="2" />
      <ellipse cx="120" cy="140" rx="62" ry="6" fill={C.blue} opacity="0.16" />

      {/* the finished plinth: the logo, exactly */}
      <rect x="82" y="114" width="76" height="26" fill={C.charcoal} />
      <rect x="96" y="88" width="48" height="26" fill={C.stone} />
      <rect x="110" y="62" width="20" height="26" fill={C.blue} />

      {/* a little sparkle on the piece */}
      <g stroke={C.blue} strokeWidth="2" strokeLinecap="round">
        <line x1="142" y1="58" x2="148" y2="52" />
        <line x1="146" y1="66" x2="154" y2="66" />
        <line x1="98" y1="58" x2="92" y2="52" />
      </g>
    </svg>
  )
}
