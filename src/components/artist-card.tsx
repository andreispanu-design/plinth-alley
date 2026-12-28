import Link from 'next/link'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { FollowButton } from '@/components/follow-button'
import { ProfileLinks } from '@/components/profile-links'
import type { FollowStats, Profile } from '@/types'

/** "About the artist" — sits under a piece so people can follow, commission or find them elsewhere. */
export function ArtistCard({
  profile,
  stats,
  isOwn,
  viewerFollows,
  canFollow,
}: {
  profile: Profile
  stats: FollowStats
  isOwn: boolean
  viewerFollows: boolean
  canFollow: boolean
}) {
  const hasLinks = profile.commissionsOpen || profile.links.length > 0
  return (
    <section aria-labelledby="about-artist" className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <h2 id="about-artist" className="mb-4 text-sm font-medium text-muted-foreground">
        About the artist
      </h2>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <Link href={`/${profile.username}`} className="flex min-w-0 flex-1 items-start gap-3.5 group">
          <Avatar className="h-14 w-14 shrink-0">
            <AvatarImage src={profile.avatarUrl ?? undefined} alt="" />
            <AvatarFallback>{profile.username.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-lg font-semibold tracking-[-0.01em] group-hover:underline">
              <span className="text-primary">@</span>
              {profile.username}
            </p>
            <p className="text-sm text-muted-foreground">
              {stats.followers} {stats.followers === 1 ? 'follower' : 'followers'}
            </p>
            {profile.bio ? <p className="mt-1.5 max-w-prose text-sm text-[#3A352F]">{profile.bio}</p> : null}
          </div>
        </Link>
        <div className="shrink-0">
          {isOwn ? (
            <Button asChild variant="outline" size="sm">
              <Link href="/studio/profile">Edit profile</Link>
            </Button>
          ) : (
            <FollowButton username={profile.username} initialFollowing={viewerFollows} canFollow={canFollow} />
          )}
        </div>
      </div>
      {hasLinks ? (
        <ProfileLinks profile={profile} className="mt-4 border-t border-border pt-4" />
      ) : isOwn ? (
        <p className="mt-4 border-t border-border pt-4 text-sm text-muted-foreground">
          Add your website, shop or socials so people can find you.{' '}
          <Link href="/studio/profile" className="font-medium text-primary-deep hover:underline">
            Add links
          </Link>
        </p>
      ) : null}
    </section>
  )
}
