import Link from 'next/link'
import { auth } from '@clerk/nextjs/server'
import { getFeed, getFollowedIds, supabaseConfigured } from '@/lib/supabase/queries'
import { AlbumFeedCard } from '@/components/album-feed-card'
import { PollFeedCard } from '@/components/poll-feed-card'
import { HomeHero } from '@/components/home-hero'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default async function HomePage() {
  const { userId } = await auth()
  const items = supabaseConfigured() ? await getFeed(userId) : []
  const ownerIds = items.map((it) => (it.kind === 'album' ? it.album.ownerId : it.poll.ownerId))
  const followed = await getFollowedIds(userId, [...new Set(ownerIds)])

  return (
    <div className="mx-auto flex max-w-screen-xl flex-col gap-10">
      <HomeHero />

      <div id="feed" className="flex scroll-mt-20 flex-col gap-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl">Latest concepts</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Renders and design polls from the community.
            </p>
          </div>
          {userId ? (
            <Button asChild size="sm">
              <Link href="/studio">Go to Studio</Link>
            </Button>
          ) : null}
        </div>

        {!supabaseConfigured() ? (
          <Card>
            <CardContent className="pt-4 text-sm text-muted-foreground">
              The database isn’t connected yet. Add the Supabase env vars and apply{' '}
              <code>supabase/schema.sql</code>, then reload.
            </CardContent>
          </Card>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-sm text-muted-foreground">
                Nothing here yet. Be the first to share a concept.
              </p>
              {userId ? (
                <Button asChild size="sm">
                  <Link href="/studio">Go to Studio</Link>
                </Button>
              ) : (
                <p className="text-sm text-muted-foreground">Sign in to post one.</p>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col">
            {items.map((item, i) => {
              const ownerId = item.kind === 'album' ? item.album.ownerId : item.poll.ownerId
              const key = item.kind === 'album' ? item.album.id : item.poll.id
              return (
                <div key={key}>
                  {i > 0 ? (
                    <div
                      aria-hidden
                      className="my-10 h-px bg-gradient-to-r from-transparent via-led/70 to-transparent shadow-[0_0_10px_oklch(var(--led)/0.45)]"
                    />
                  ) : null}
                  {item.kind === 'album' ? (
                    <AlbumFeedCard
                      album={item.album}
                      canReact={Boolean(userId)}
                      viewerId={userId}
                      viewerFollows={followed.has(ownerId)}
                    />
                  ) : (
                    <PollFeedCard
                      poll={item.poll}
                      canReact={Boolean(userId)}
                      viewerId={userId}
                      viewerFollows={followed.has(ownerId)}
                    />
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
