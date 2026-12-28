import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import {
  getFollowing,
  getOwnAlbums,
  getOwnPolls,
  getProfileByUserId,
  supabaseConfigured,
} from '@/lib/supabase/queries'
import { StudioAlbumCard } from '@/components/studio-album-card'
import { StudioPollCard } from '@/components/studio-poll-card'
import { NewWorkCard } from '@/components/new-work-card'
import { FollowButton } from '@/components/follow-button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import type { Album, Poll } from '@/types'

export const metadata: Metadata = { title: 'Studio — Plinth Alley' }

type Props = { searchParams: Promise<{ tab?: string }> }

function TabLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`relative -mb-px inline-flex h-9 items-center border-b-2 px-1 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
        active
          ? 'border-primary text-foreground'
          : 'border-transparent text-muted-foreground hover:text-foreground'
      }`}
    >
      {children}
    </Link>
  )
}

function AlbumSection({ albums, username }: { albums: Album[]; username: string }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        Albums · {albums.length}
      </h2>
      <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {albums.map((album) => (
          <StudioAlbumCard key={album.id} album={album} username={username} />
        ))}
        <NewWorkCard href="/upload/album" label="New album" hint="One or more renders" />
      </div>
    </section>
  )
}

function PollSection({ polls, username }: { polls: Poll[]; username: string }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        Polls · {polls.length}
      </h2>
      <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {polls.map((poll) => (
          <StudioPollCard key={poll.id} poll={poll} username={username} />
        ))}
        <NewWorkCard
          href="/upload/poll"
          label="New poll"
          hint="2–4 directions · community votes"
        />
      </div>
    </section>
  )
}

export default async function StudioPage({ searchParams }: Props) {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  if (!supabaseConfigured()) {
    return (
      <div className="mx-auto max-w-screen-xl">
        <h1 className="text-3xl">Studio</h1>
        <Card className="mt-4">
          <CardContent className="pt-4 text-sm text-muted-foreground">
            The database isn’t connected yet. Add the Supabase env vars to{' '}
            <code>.env.local</code> and apply <code>supabase/schema.sql</code>, then reload.
          </CardContent>
        </Card>
      </div>
    )
  }

  const profile = await getProfileByUserId(userId)
  if (!profile) redirect('/onboarding')

  const tab = (await searchParams).tab === 'following' ? 'following' : 'work'
  const [albums, polls, following] = await Promise.all([
    getOwnAlbums(userId),
    getOwnPolls(userId),
    getFollowing(userId),
  ])
  const total = albums.length + polls.length
  const showcaseCount =
    albums.filter((a) => a.visibility === 'showcase').length +
    polls.filter((p) => p.visibility === 'showcase').length

  return (
    <div className="mx-auto flex max-w-screen-xl flex-col gap-6">
      <div>
        <h1 className="text-4xl">Studio</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
          Everything you post stays private until you publish it to{' '}
          <Link href={`/${profile.username}`} className="text-primary underline-offset-2 hover:underline">
            your portfolio
          </Link>
          .
        </p>
      </div>

      <div className="flex gap-6 border-b border-border">
        <TabLink href="/studio" active={tab === 'work'}>
          Work · {total}
        </TabLink>
        <TabLink href="/studio?tab=following" active={tab === 'following'}>
          Following · {following.length}
        </TabLink>
      </div>

      {tab === 'work' ? (
        <div className="flex flex-col gap-10">
          {total === 0 ? (
            <p className="max-w-prose text-sm text-muted-foreground">
              Nothing here yet — use the tiles below to upload a design or start a poll.
            </p>
          ) : (
            <dl className="flex flex-wrap items-baseline gap-x-5 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              <div className="flex items-baseline gap-1.5">
                <dd className="text-base text-foreground">{total}</dd>
                <span>uploads</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <dd className="text-base text-foreground">{showcaseCount}</dd>
                <span>in portfolio</span>
              </div>
            </dl>
          )}
          <AlbumSection albums={albums} username={profile.username} />
          <PollSection polls={polls} username={profile.username} />
        </div>
      ) : following.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-sm text-muted-foreground">
              You’re not following anyone yet. Open an artist from the{' '}
              <Link href="/" className="text-primary underline-offset-2 hover:underline">
                feed
              </Link>{' '}
              and hit Follow.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {following.map((artist) => (
            <div key={artist.id} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
              <Link href={`/${artist.username}`} className="shrink-0">
                <Avatar className="h-11 w-11">
                  <AvatarImage src={artist.avatarUrl ?? undefined} alt={artist.username} />
                  <AvatarFallback>{artist.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/${artist.username}`} className="block truncate font-display text-sm font-semibold hover:underline">
                  <span className="text-primary">@</span>
                  {artist.username}
                </Link>
                {artist.bio ? <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{artist.bio}</p> : null}
                <div className="mt-2.5">
                  <FollowButton username={artist.username} initialFollowing canFollow size="sm" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
