import Link from 'next/link'

/** Prominent "add" tile — same job as the Upload button, sized like a post card. */
export function NewWorkCard({
  href = '/upload/album',
  label = 'New concept',
  hint = 'Upload renders · start a poll',
}: { href?: string; label?: string; hint?: string } = {}) {
  return (
    <Link
      href={href}
      className="group flex aspect-video flex-col items-center justify-center gap-2.5 rounded-lg border border-dashed border-primary/40 bg-primary/[0.04] text-center transition-colors hover:border-primary/70 hover:bg-primary/10"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/50 text-primary shadow-glow-sm transition-transform group-hover:scale-110">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          aria-hidden
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </span>
      <span className="font-display text-sm font-semibold uppercase tracking-[0.04em]">
        {label}
      </span>
      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        {hint}
      </span>
    </Link>
  )
}
