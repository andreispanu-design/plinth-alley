import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import { isAdminUserId } from '@/lib/admin'
import { supabaseConfigured } from '@/lib/supabase/queries'
import { getInsights, INSIGHTS_DAYS, type RankedPiece, type Total } from '@/lib/supabase/insights'
import { ActivityChart } from '@/components/admin/activity-chart'

export const metadata: Metadata = { title: 'Insights — Plinth Alley' }
export const dynamic = 'force-dynamic'

const VERCEL_ANALYTICS_URL = 'https://vercel.com/asp-design/plinth-alley/analytics'

function StatTile({ label, stat }: { label: string; stat: Total }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-3xl font-semibold tabular-nums tracking-[-0.02em] text-foreground">{stat.total}</dd>
      <dd className="text-xs text-muted-foreground">
        {stat.last7 > 0 ? (
          <span className="font-medium text-primary-deep">+{stat.last7}</span>
        ) : (
          <span>No change</span>
        )}{' '}
        in the last 7 days
      </dd>
    </div>
  )
}

function Panel({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base font-semibold tracking-[-0.01em]">{title}</h2>
        {note ? <span className="text-xs text-muted-foreground">{note}</span> : null}
      </div>
      {children}
    </section>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-4 text-sm text-muted-foreground">{children}</p>
}

function PieceList({ items, unit }: { items: RankedPiece[]; unit: [string, string] }) {
  return (
    <ol className="flex flex-col">
      {items.map((p, i) => (
        <li key={`${p.kind}-${p.id}`} className="flex items-baseline gap-3 border-t border-border py-2.5 first:border-t-0">
          <span className="w-4 shrink-0 text-xs tabular-nums text-muted-foreground">{i + 1}</span>
          <Link
            href={`/${p.username}/${p.kind === 'album' ? 'albums' : 'polls'}/${p.id}`}
            className="min-w-0 flex-1 truncate text-sm hover:underline"
          >
            <span className="font-medium text-foreground">{p.title}</span>{' '}
            <span className="text-muted-foreground">
              {p.kind === 'poll' ? 'poll · ' : ''}@{p.username}
            </span>
          </Link>
          <span className="shrink-0 text-sm tabular-nums text-foreground">
            {p.value} <span className="text-muted-foreground">{p.value === 1 ? unit[0] : unit[1]}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}

export default async function InsightsPage() {
  const { userId } = await auth()
  if (!isAdminUserId(userId)) notFound()
  if (!supabaseConfigured()) notFound()

  const data = await getInsights()
  const { totals, daily } = data
  const catMax = Math.max(1, ...data.categories.map((c) => c.value))

  return (
    <div className="mx-auto flex max-w-screen-xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="text-sm text-muted-foreground hover:text-foreground">
            ← Admin
          </Link>
          <h1 className="mt-1 text-3xl">Insights</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            What artists and visitors are doing on Plinth Alley, from the app’s own data. Daily
            charts and rankings cover the last {INSIGHTS_DAYS} days (Madrid time).
          </p>
        </div>
        <a
          href={VERCEL_ANALYTICS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border-[1.5px] border-foreground px-3.5 text-sm font-medium transition-colors hover:bg-foreground hover:text-background"
        >
          Visitors &amp; traffic in Vercel ↗
        </a>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatTile label="Artists" stat={totals.artists} />
        <StatTile label="Albums" stat={totals.pieces} />
        <StatTile label="Polls" stat={totals.polls} />
        <StatTile label="Votes" stat={totals.votes} />
        <StatTile label="Reactions" stat={totals.reactions} />
        <StatTile label="Follows" stat={totals.follows} />
      </dl>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-[-0.01em]">Daily activity</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <ActivityChart title="New artists" unit={['artist', 'artists']} points={daily.artists} />
          <ActivityChart title="Uploads" unit={['upload', 'uploads']} points={daily.uploads} />
          <ActivityChart title="Reactions" unit={['reaction', 'reactions']} points={daily.reactions} />
          <ActivityChart title="Poll votes" unit={['vote', 'votes']} points={daily.votes} />
        </div>
        <p className="text-xs text-muted-foreground">Each chart has its own scale; the number at the top right is its busiest day.</p>
      </section>

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="Most viewed" note="all time">
          {data.mostViewed.length ? <PieceList items={data.mostViewed} unit={['view', 'views']} /> : <Empty>No views yet.</Empty>}
        </Panel>
        <Panel title="Most reacted to" note={`last ${INSIGHTS_DAYS} days`}>
          {data.mostReacted.length ? (
            <PieceList items={data.mostReacted} unit={['reaction', 'reactions']} />
          ) : (
            <Empty>No reactions in this period.</Empty>
          )}
        </Panel>
        <Panel title="Gaining followers" note={`last ${INSIGHTS_DAYS} days`}>
          {data.risingArtists.length ? (
            <ol className="flex flex-col">
              {data.risingArtists.map((a, i) => (
                <li key={a.username} className="flex items-baseline gap-3 border-t border-border py-2.5 first:border-t-0">
                  <span className="w-4 shrink-0 text-xs tabular-nums text-muted-foreground">{i + 1}</span>
                  <Link href={`/${a.username}`} className="flex-1 text-sm font-medium hover:underline">@{a.username}</Link>
                  <span className="text-sm tabular-nums">
                    +{a.value} <span className="text-muted-foreground">{a.value === 1 ? 'follower' : 'followers'}</span>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <Empty>No new follows in this period.</Empty>
          )}
        </Panel>
        <Panel title="Categories" note="albums on show">
          {data.categories.length ? (
            <ul className="flex flex-col gap-2.5">
              {data.categories.map((c) => (
                <li key={c.slug} className="grid grid-cols-[7.5rem_1fr] items-center gap-3 text-sm">
                  <Link href={`/?category=${c.slug}#feed`} className="truncate hover:underline">{c.label}</Link>
                  <div className="flex items-center gap-2">
                    <div className="h-3 rounded-r-[4px] bg-primary" style={{ width: `${(c.value / catMax) * 100}%`, minWidth: 3 }} title={`${c.label}: ${c.value}`} />
                    <span className="shrink-0 tabular-nums text-muted-foreground">{c.value}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No categorised albums on show yet.</Empty>
          )}
        </Panel>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Page views, visitors, referrers, countries and devices come from Vercel Web Analytics
        (cookieless). It only counts visits to plinthalley.com, not localhost.{' '}
        <a href={VERCEL_ANALYTICS_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
          Open Vercel Analytics
        </a>
      </p>
    </div>
  )
}
