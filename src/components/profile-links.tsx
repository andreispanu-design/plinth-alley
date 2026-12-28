import { displayUrl } from '@/lib/links'
import { cn } from '@/lib/utils'
import type { Profile } from '@/types'

function ExternalIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  )
}

const linkRel = 'nofollow ugc noopener noreferrer'

/** The "Open for commissions" badge — a link when the artist gave one. */
export function CommissionsBadge({ profile }: { profile: Pick<Profile, 'commissionsOpen' | 'commissionsUrl'> }) {
  if (!profile.commissionsOpen) return null
  const inner = (
    <>
      <span aria-hidden className="h-2 w-2 rounded-full bg-primary" />
      Open for commissions
      {profile.commissionsUrl ? <ExternalIcon /> : null}
    </>
  )
  const cls =
    'inline-flex h-8 items-center gap-2 rounded-full bg-primary/10 px-3 text-sm font-medium text-primary-deep'
  return profile.commissionsUrl ? (
    <a href={profile.commissionsUrl} target="_blank" rel={linkRel} className={cn(cls, 'transition-colors hover:bg-primary/15')}>
      {inner}
    </a>
  ) : (
    <span className={cls}>{inner}</span>
  )
}

/** Commissions badge + the artist's outbound links, as a wrapping chip row. */
export function ProfileLinks({ profile, className }: { profile: Profile; className?: string }) {
  if (!profile.commissionsOpen && profile.links.length === 0) return null
  return (
    <ul className={cn('flex flex-wrap items-center gap-2', className)}>
      {profile.commissionsOpen ? (
        <li>
          <CommissionsBadge profile={profile} />
        </li>
      ) : null}
      {profile.links.map((link) => (
        <li key={link.url}>
          <a
            href={link.url}
            target="_blank"
            rel={linkRel}
            title={displayUrl(link.url)}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-sm text-foreground transition-colors hover:border-foreground/40"
          >
            {link.label}
            <span className="text-muted-foreground">
              <ExternalIcon />
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}
