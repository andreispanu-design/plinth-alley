import Link from 'next/link'

export type ViewTab = { href: string; label: string; count?: number; active: boolean }

/**
 * Underlined tab switch (Artwork · Polls · …). Plain links, so each view has
 * its own URL and works without JavaScript.
 */
export function ViewTabs({ tabs, label }: { tabs: ViewTab[]; label: string }) {
  return (
    <nav aria-label={label} className="flex gap-6 border-b border-border">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          scroll={false}
          aria-current={t.active ? 'page' : undefined}
          className={`relative -mb-px inline-flex h-10 items-center gap-1.5 border-b-2 px-0.5 text-[15px] transition-colors ${
            t.active
              ? 'border-primary font-medium text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          {t.label}
          {t.count !== undefined ? (
            <span className={`text-sm ${t.active ? 'text-muted-foreground' : 'text-muted-foreground/80'}`}>
              {t.count}
            </span>
          ) : null}
        </Link>
      ))}
    </nav>
  )
}

/** `?view=polls` → 'polls'; anything else → 'artwork' (the default). */
export function parseView(raw: string | string[] | undefined): 'artwork' | 'polls' {
  return raw === 'polls' ? 'polls' : 'artwork'
}
