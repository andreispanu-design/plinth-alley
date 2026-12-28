import Link from 'next/link'
import { auth } from '@clerk/nextjs/server'
import { getFeed, getFollowedIds, supabaseConfigured } from '@/lib/supabase/queries'
import { AlbumFeedCard } from '@/components/album-feed-card'
import { PollFeedCard } from '@/components/poll-feed-card'
import { HomeHero } from '@/components/home-hero'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ViewTabs, parseView } from '@/components/view-tabs'

type Props = { searchParams: Promise<{ view?: string }> }

export default async function HomePage({ searchParams }: Props) {
  const view = parseView((await searchParams).view)
  const { userId } = await auth()
  const allItems = supabaseConfigured() ? await getFeed(userId) : []
  const albumCount = allItems.filter((it) => it.kind === 'album').length
  const pollCount = allItems.length - albumCount
  // Artwork leads; polls live behind their own tab.
  const items = allItems.filter((it) => (view === 'polls' ? it.kind === 'poll' : it.kind === 'album'))
  const ownerIds = items.map((it) => (it.kind === 'album' ? it.album.ownerId : it.poll.ownerId))
  const followed = await getFollowedIds(userId, [...new Set(ownerIds)])

  return (
    <div className="mx-auto -mb-6 flex max-w-[1120px] flex-col sm:-mb-8">
      <HomeHero signedIn={Boolean(userId)} />

      <section id="feed" className="flex scroll-mt-24 flex-col gap-6 py-10 sm:py-14">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[2rem] tracking-[-0.02em]">Fresh on the plinth</h2>
          {userId ? (
            <Link href="/studio" className="font-medium text-primary-deep hover:text-foreground">
              Go to your Studio
            </Link>
          ) : null}
        </div>

        <ViewTabs
          label="Feed"
          tabs={[
            { href: '/#feed', label: 'Work', count: albumCount, active: view === 'artwork' },
            { href: '/?view=polls#feed', label: 'Polls', count: pollCount, active: view === 'polls' },
          ]}
        />

        {!supabaseConfigured() ? (
          <Card>
            <CardContent className="pt-5 text-sm text-muted-foreground">
              The database isn’t connected yet. Add the Supabase env vars and apply{' '}
              <code>supabase/schema.sql</code>, then reload.
            </CardContent>
          </Card>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-[#3A352F]">
                {view === 'polls'
                  ? 'No open questions yet. Start a poll when you can’t decide between pieces.'
                  : 'Nothing on the plinth yet. Be the first to show your work.'}
              </p>
              {userId ? (
                <Button asChild>
                  <Link href={view === 'polls' ? '/upload/poll' : '/upload/album'}>
                    {view === 'polls' ? 'Start a poll' : 'Upload your work'}
                  </Link>
                </Button>
              ) : (
                <p className="text-sm text-muted-foreground">Sign up to post the first piece.</p>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid items-start gap-6 md:grid-cols-2">
            {items.map((item) => {
              const ownerId = item.kind === 'album' ? item.album.ownerId : item.poll.ownerId
              const key = item.kind === 'album' ? item.album.id : item.poll.id
              return item.kind === 'album' ? (
                <AlbumFeedCard
                  key={key}
                  album={item.album}
                  canReact={Boolean(userId)}
                  viewerId={userId}
                  viewerFollows={followed.has(ownerId)}
                />
              ) : (
                <PollFeedCard
                  key={key}
                  poll={item.poll}
                  canReact={Boolean(userId)}
                  viewerId={userId}
                  viewerFollows={followed.has(ownerId)}
                />
              )
            })}
          </div>
        )}
      </section>

      <HowItWorks />
    </div>
  )
}

const STEPS = [
  {
    title: 'Upload',
    body: 'Add a single piece or a whole series as an album. It stays private in your Studio until you’re ready.',
  },
  {
    title: 'Get seen',
    body: 'Put it on show and it joins your public portfolio and the feed, where people can follow you and react.',
  },
  {
    title: 'Ask the crowd',
    body: 'Torn between two directions? Open a 24-hour poll and let the community vote on it.',
  },
]

function HowItWorks() {
  return (
    <section className="full-bleed border-y border-border bg-card">
      <div className="container max-w-[1152px] py-16 sm:py-[72px]">
        <h2 className="mb-10 text-[2rem] tracking-[-0.02em]">How it works</h2>
        <ol className="flex flex-wrap gap-10">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex-[1_1_260px]">
              <span
                aria-hidden
                className="mb-3.5 flex h-9 w-9 items-center justify-center rounded-lg bg-foreground font-medium text-background"
              >
                {i + 1}
              </span>
              <h3 className="text-[1.375rem] tracking-[-0.02em]">{step.title}</h3>
              <p className="mt-2 leading-[1.55] text-[#3A352F]">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
