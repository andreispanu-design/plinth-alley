import type { Metadata } from 'next'
import Link from 'next/link'
import { ViewTabs } from '@/components/view-tabs'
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
import { Button } from '@/components/ui/button'
import { SpaceSwitch } from '@/components/space-switch'
import { StudioIllustration } from '@/components/space-illustrations'
import { StudioExplainer } from '@/components/studio-explainer'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import type { Album, Poll } from '@/types'

export const metadata: Metadata = { title: 'Studio — Plinth Alley' }

type Props = { searchParams: Promise<{ tab?: string }> }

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
        <NewWorkCard href="/upload/album" label="New album" hint="One or more pieces" />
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

  const rawTab = (await searchParams).tab
  const tab = rawTab === 'following' ? 'following' : rawTab === 'polls' ? 'polls' : 'artwork'
  const [albums, polls, following] = await Promise.all([
    getOwnAlbums(userId),
    getOwnPolls(userId),
    getFollowing(userId),
  ])
  // Counts for the tab you're on (albums or polls).
  const items: { visibility: string }[] = tab === 'polls' ? polls : albums
  const count = items.length
  const onShowCount = items.filter((x) => x.visibility === 'showcase').length

  return (
    <div className="mx-auto flex max-w-screen-xl flex-col gap-6">
      <SpaceSwitch active="studio" username={profile.username} />
      <header className="flex items-center justify-between gap-6 rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="flex min-w-0 flex-col gap-3">
          <h1 className="text-4xl">Studio</h1>
          <p className="max-w-xl text-sm text-muted-foreground">
            Your workspace. Everything you upload starts here, private. Put a piece on show and it
            joins your portfolio and the feed.
          </p>
          <div>
            <Button asChild variant="outline" size="sm">
              <Link href="/studio/profile">Edit profile</Link>
            </Button>
          </div>
        </div>
        <StudioIllustration className="hidden h-36 w-auto shrink-0 md:block" />
      </header>

      <StudioExplainer />

      <ViewTabs
        label="Studio"
        tabs={[
          { href: '/studio', label: 'Work', count: albums.length, active: tab === 'artwork' },
          { href: '/studio?tab=polls', label: 'Polls', count: polls.length, active: tab === 'polls' },
          { href: '/studio?tab=following', label: 'Following', count: following.length, active: tab === 'following' },
        ]}
      />

      {tab === 'artwork' || tab === 'polls' ? (
        <div className="flex flex-col gap-10">
          {count === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-6 py-10 text-center">
              <StudioIllustration className="h-24 w-auto" />
              <p className="max-w-md text-sm text-muted-foreground">
                {tab === 'polls'
                  ? 'No polls yet. Use the tile below to ask the community to pick between two or more pieces.'
                  : 'Your Studio is empty. Use the tile below to upload your first piece. It stays private until you put it on show.'}
              </p>
            </div>
          ) : (
            <dl className="flex flex-wrap items-baseline gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <div className="flex items-baseline gap-1.5">
                <dd className="font-semibold tabular-nums text-foreground">{count}</dd>
                <dt>{tab === 'polls' ? (count === 1 ? 'poll' : 'polls') : count === 1 ? 'album' : 'albums'}</dt>
              </div>
              <div className="flex items-center gap-1.5">
                <span aria-hidden className="h-2 w-2 rounded-full bg-primary" />
                <dd className="font-semibold tabular-nums text-foreground">{onShowCount}</dd>
                <dt>on show</dt>
              </div>
              <div className="flex items-center gap-1.5">
                <dd className="font-semibold tabular-nums text-foreground">{count - onShowCount}</dd>
                <dt>private</dt>
              </div>
            </dl>
          )}
          {tab === 'artwork' ? (
            <AlbumSection albums={albums} username={profile.username} />
          ) : (
            <PollSection polls={polls} username={profile.username} />
          )}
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
