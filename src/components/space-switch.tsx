import Link from 'next/link'
import { cn } from '@/lib/utils'
import { PencilIcon, PlinthIcon } from '@/components/visibility-icons'

/**
 * Owner-only switch between the two spaces: the private Studio (everything you
 * make) and the public portfolio (the part of it that's on show).
 */
export function SpaceSwitch({ active, username }: { active: 'studio' | 'portfolio'; username: string }) {
  const items = [
    { key: 'studio' as const, href: '/studio', label: 'Studio', sub: 'Private · only you', icon: <PencilIcon size={16} /> },
    { key: 'portfolio' as const, href: `/${username}`, label: 'Portfolio', sub: 'Public · everyone', icon: <PlinthIcon size={16} /> },
  ]
  return (
    <nav aria-label="Your spaces" className="inline-flex w-fit rounded-2xl bg-muted p-1">
      {items.map((it) => {
        const on = it.key === active
        return (
          <Link
            key={it.key}
            href={it.href}
            aria-current={on ? 'page' : undefined}
            className={cn(
              'flex items-center gap-2.5 rounded-xl px-4 py-2 transition-colors',
              on ? 'bg-card text-foreground shadow-sm ring-1 ring-border' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <span className={cn('flex items-center', it.key === 'studio' && on ? 'text-foreground' : '')}>{it.icon}</span>
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-semibold">{it.label}</span>
              <span className="text-[11px] text-muted-foreground">{it.sub}</span>
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
