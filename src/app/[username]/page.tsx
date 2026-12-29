import type { Metadata } from 'next'
import { ProfileLinks } from '@/components/profile-links'
import { SpaceSwitch } from '@/components/space-switch'
import { PortfolioIllustration } from '@/components/space-illustrations'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import {
  getFollowStats,
  getProfileByUsername,
  getShowcaseAlbums,
  getShowcasePolls,
  isFollowing,
  supabaseConfigured,
} from '@/lib/supabase/queries'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { WorkCarousel } from '@/components/work-carousel'
import { FollowButton } from '@/components/follow-button'
import { BackButton } from '@/components/back-button'
import { PollIcon } from '@/components/icons'
import { ViewTabs, parseView } from '@/components/view-tabs'
import type { Album, Poll } from '@/types'

type Props = {
  params: Promise<{ username: string }>
  searchParams: Promise<{ view?: string }>
}

function AlbumsSection({ username, albums }: { username: string; albums: Album[] }) {
  if (albums.length === 0) return null
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        Albums · {albums.length}
      </h2>
      <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {albums.map((album) => (
          <article key={album.id} className="flex flex-col gap-2.5">
            <WorkCarousel images={album.images} alt={album.title} />
            <Link
              href={`/${username}/albums/${album.id}`}
              className="truncate px-0.5 font-display text-sm font-semibold hover:underline"
            >
              {album.title}
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}

function PollsSection({ username, polls }: { username: string; polls: Poll[] }) {
  if (polls.length === 0) return null
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        Polls · {polls.length}
      </h2>
      <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {polls.map((poll) => {
          const cover = poll.options[0]?.imageUrl
          return (
            <article key={poll.id} className="flex flex-col gap-2.5">
              <Link
                href={`/${username}/polls/${poll.id}`}
                className="relative block aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted"
              >
                {cover ? (
                  <Image src={cover} alt={poll.question} fill className="object-cover" sizes="360px" />
                ) : null}
                <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-background/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-primary backdrop-blur">
                  <PollIcon className="text-[11px]" />
                  {poll.isClosed ? 'Closed' : 'Open'}
                </span>
              </Link>
              <Link
                href={`/${username}/polls/${poll.id}`}
                className="truncate px-0.5 font-display text-sm font-semibold hover:underline"
              >
                {poll.question}
              </Link>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = supabaseConfigured() ? await getProfileByUsername((await params).username) : null
  if (!profile) return { title: 'Not found — Plinth Alley' }
  return {
    title: `@${profile.username} — Plinth Alley`,
    description: profile.bio ?? `Work by @${profile.username}`,
  }
}

export default async function ProfilePage({ params, searchParams }: Props) {
  const view = parseView((await searchParams).view)
  if (!supabaseConfigured()) notFound()

  const profile = await getProfileByUsername((await params).username)
  if (!profile) notFound()

  const { userId } = await auth()
  const isOwnProfile = userId === profile.id
  if (profile.suspended && !isOwnProfile) notFound()

  const [albums, polls, stats, viewerFollows] = await Promise.all([
    getShowcaseAlbums(profile.id),
    getShowcasePolls(profile.id),
    getFollowStats(profile.id),
    userId && !isOwnProfile ? isFollowing(userId, profile.id) : Promise.resolve(false),
  ])
  const joined = new Date(profile.createdAt).getFullYear()
  const total = albums.length + polls.length

  return (
    <div className="mx-auto flex max-w-screen-xl flex-col gap-6">
      {isOwnProfile ? (
        <SpaceSwitch active="portfolio" username={profile.username} />
      ) : (
        <BackButton fallback="/" label="Back" />
      )}
      <header className="relative overflow-hidden rounded-xl border border-border bg-card p-6 sm:p-8">
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
          <Avatar className="h-20 w-20 shrink-0">
            <AvatarImage src={profile.avatarUrl ?? undefined} alt={profile.username} />
            <AvatarFallback className="text-xl">
              {profile.username.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Portfolio
            </p>
            <h1 className="text-3xl sm:text-4xl">
              <span className="font-sans font-normal text-[0.72em] text-primary">@</span>
              {profile.username}
            </h1>
            {profile.bio ? (
              <p className="mt-1.5 max-w-prose text-sm text-muted-foreground">{profile.bio}</p>
            ) : null}
            <ProfileLinks profile={profile} className="mt-3" />
            <dl className="mt-3.5 flex flex-wrap items-baseline gap-x-5 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              <div className="flex items-baseline gap-1.5">
                <dt className="sr-only">Pieces on show</dt>
                <dd className="text-base text-foreground">{total}</dd>
                <span>{total === 1 ? 'piece' : 'pieces'}</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <dt className="sr-only">Followers</dt>
                <dd className="text-base text-foreground">{stats.followers}</dd>
                <span>{stats.followers === 1 ? 'follower' : 'followers'}</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <dt className="sr-only">Following</dt>
                <dd className="text-base text-foreground">{stats.following}</dd>
                <span>following</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <dt className="sr-only">Member since</dt>
                <dd>since {joined}</dd>
              </div>
            </dl>
          </div>

          {isOwnProfile ? (
            <div className="flex shrink-0 gap-2 self-start sm:self-center">
              <Button asChild variant="outline" size="sm">
                <Link href="/studio/profile">Edit profile</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/studio">Manage in Studio</Link>
              </Button>
            </div>
          ) : (
            <div className="shrink-0 self-start sm:self-center">
              <FollowButton
                username={profile.username}
                initialFollowing={viewerFollows}
                canFollow={Boolean(userId)}
              />
            </div>
          )}
        </div>
      </header>

      {isOwnProfile && profile.suspended ? (
        <Card className="border-led/40">
          <CardContent className="py-4 text-sm text-led">
            Your account is suspended. Your portfolio is hidden from everyone else until this is
            resolved.
          </CardContent>
        </Card>
      ) : isOwnProfile ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3">
          <p className="flex items-center gap-2.5 text-sm text-foreground">
            <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary ring-4 ring-primary/15" />
            <span>
              <span className="font-medium">This is your public portfolio</span>
              <span className="text-muted-foreground"> — what visitors see. Only pieces you put on show appear here.</span>
            </span>
          </p>
          <Link href="/studio" className="text-sm font-medium text-primary-deep hover:underline">
            Back to Studio
          </Link>
        </div>
      ) : null}

      {total === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-12 text-center">
          <PortfolioIllustration className="h-28 w-auto" />
          <p className="font-medium">Nothing on show yet</p>
          <p className="max-w-md text-sm text-muted-foreground">
            {isOwnProfile
              ? 'Pieces you put on show from your Studio appear here, for everyone to see.'
              : `@${profile.username} hasn’t put anything on show yet. Follow them to see it first.`}
          </p>
          {isOwnProfile ? (
            <Button asChild size="sm">
              <Link href="/studio">Go to your Studio</Link>
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {polls.length > 0 ? (
            <ViewTabs
              label="Portfolio"
              tabs={[
                { href: `/${profile.username}`, label: 'Work', count: albums.length, active: view === 'artwork' },
                { href: `/${profile.username}?view=polls`, label: 'Polls', count: polls.length, active: view === 'polls' },
              ]}
            />
          ) : null}
          {view === 'polls' && polls.length > 0 ? (
            <PollsSection username={profile.username} polls={polls} />
          ) : albums.length > 0 ? (
            <AlbumsSection username={profile.username} albums={albums} />
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">No artwork on show yet.</p>
          )}
        </div>
      )}
    </div>
  )
}
