import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { PlinthLogo } from '@/components/plinth-logo'

/**
 * Homepage intro — a dramatic neon car outline dissolving into black,
 * with the pitch, so the feed doesn't just start cold.
 */
export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden rounded-2xl border border-border">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-b from-card via-background to-black"
      />
      <div
        aria-hidden
        className="absolute -right-24 top-1/2 -z-10 h-[130%] w-2/3 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl"
      />

      <PlinthLogo className="pointer-events-none absolute -bottom-6 right-6 -z-10 w-[60%] max-w-[360px] text-foreground opacity-20 sm:w-[40%] sm:opacity-60" />

      <div className="relative flex flex-col gap-4 p-6 sm:gap-5 sm:p-12 md:max-w-[62%] md:py-16">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary sm:text-[11px] sm:tracking-[0.22em]">
          Car concept &amp; portfolio
        </span>
        <h1 className="text-[1.75rem] leading-[1.1] sm:text-5xl sm:leading-[1.05]">
          Build the studio.
          <br />
          Put the tough calls to a vote.
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Plinth Alley is a home for car concept design — publish renders to a portfolio that’s
          yours, and when you’re torn between directions, open a poll and let the crowd help you
          choose. No pile-on comments, no downvotes, just the community weighing in.
        </p>
        <div className="flex flex-wrap items-center gap-4 pt-1">
          <Button asChild size="lg">
            <Link href="/studio">Go to Studio</Link>
          </Button>
          <Link
            href="#feed"
            className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
          >
            See what’s live ↓
          </Link>
        </div>
      </div>
    </section>
  )
}
