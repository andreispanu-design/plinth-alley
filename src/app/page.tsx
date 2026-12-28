import Link from 'next/link'
import { auth } from '@clerk/nextjs/server'
import { getFeed, supabaseConfigured } from '@/lib/supabase/queries'
import { FeedTile } from '@/components/feed-tile'
import { HomeHero } from '@/components/home-hero'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CategoryFilter } from '@/components/category-filter'
import { categoryLabel, isCategorySlug } from '@/lib/constants'

type Props = { searchParams: Promise<{ category?: string }> }

export default async function HomePage({ searchParams }: Props) {
  const { userId } = await auth()
  const raw = (await searchParams).category ?? ''
  const category = isCategorySlug(raw) ? raw : null
  // Artwork and polls together, newest first, as a gallery grid. A category shows artwork only.
  const items = supabaseConfigured() ? await getFeed(userId, { category }) : []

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

        <CategoryFilter active={category} />

        {!supabaseConfigured() ? (
          <Card>
            <CardContent className="pt-5 text-sm text-muted-foreground">
              The database isn’t connected yet. Add the Supabase env vars and apply{' '}
              <code>supabase/schema.sql</code>, then reload.
            </CardContent>
          </Card>
        ) : items.length === 0 && category ? (
          <Card>
            <CardContent className="py-12 text-center text-[#3A352F]">
              No {categoryLabel(category).toLowerCase()} on the plinth yet.
            </CardContent>
          </Card>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-[#3A352F]">Nothing on the plinth yet. Be the first to show a piece.</p>
              {userId ? (
                <Button asChild>
                  <Link href="/upload/album">Upload your first piece</Link>
                </Button>
              ) : (
                <p className="text-sm text-muted-foreground">Sign up to post the first piece.</p>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 md:gap-8">
            {items.map((item) => (
              <FeedTile key={item.kind === 'album' ? item.album.id : item.poll.id} item={item} />
            ))}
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
