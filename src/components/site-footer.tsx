import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer className="relative mt-20 border-t border-border">
      <span
        aria-hidden
        className="absolute inset-x-0 -top-px mx-auto h-[2px] max-w-3xl rounded-full bg-gradient-to-r from-transparent via-led to-transparent shadow-led"
      />
      <div className="container flex flex-col gap-6 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-display text-sm font-bold uppercase tracking-[0.08em]">
            <span className="text-primary text-glow">Car</span>vature
          </p>
          <p className="mt-1.5 max-w-xs text-xs text-muted-foreground">
            Car concept design — build a portfolio, put the tough calls to a vote.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          <Link href="/" className="transition-colors hover:text-foreground">
            Feed
          </Link>
          <Link href="/studio" className="transition-colors hover:text-foreground">
            Studio
          </Link>
          <Link href="/terms" className="transition-colors hover:text-foreground">
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  )
}
