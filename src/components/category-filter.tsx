import Link from 'next/link'
import { CATEGORIES, type CategorySlug } from '@/lib/constants'
import { cn } from '@/lib/utils'

/** Chip row above the feed (wraps from sm up, swipes on phones); each chip links to /?category=slug. */
export function CategoryFilter({ active }: { active: CategorySlug | null }) {
  const chips: { slug: CategorySlug | null; label: string }[] = [{ slug: null, label: 'All' }, ...CATEGORIES]
  return (
    <nav aria-label="Filter by category" className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:overflow-visible sm:px-0">
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {chips.map(({ slug, label }) => {
          const isActive = slug === active
          return (
            <li key={slug ?? 'all'}>
              <Link
                href={slug ? `/?category=${slug}#feed` : '/#feed'}
                scroll={false}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'inline-flex h-9 items-center whitespace-nowrap rounded-full border px-3.5 text-sm transition-colors',
                  isActive
                    ? 'border-foreground bg-foreground font-medium text-background'
                    : 'border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground'
                )}
              >
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
