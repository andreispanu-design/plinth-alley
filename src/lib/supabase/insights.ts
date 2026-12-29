import { supabaseServer } from '@/lib/supabase/server'
import { CATEGORIES, isCategorySlug, type CategorySlug } from '@/lib/constants'

/**
 * Admin-only activity numbers, computed from the app's own tables.
 *
 * Totals use exact counts. Daily series and "last 30 days" rankings read the
 * rows from that window and aggregate here — fine at this size; move them into
 * SQL (a view or RPC) once a 30-day window holds more than a few thousand rows.
 */

export const INSIGHTS_DAYS = 30
const TZ = 'Europe/Madrid'

export type DayPoint = { day: string; label: string; value: number }
export type Total = { total: number; last7: number }
export type RankedPiece = { id: string; kind: 'album' | 'poll'; title: string; username: string; value: number }
export type RankedArtist = { username: string; value: number }

export type Insights = {
  totals: Record<'artists' | 'pieces' | 'polls' | 'votes' | 'reactions' | 'follows', Total>
  daily: Record<'artists' | 'uploads' | 'reactions' | 'votes', DayPoint[]>
  mostViewed: RankedPiece[]
  mostReacted: RankedPiece[]
  risingArtists: RankedArtist[]
  categories: { slug: CategorySlug; label: string; value: number }[]
  windowStart: string
}

const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
const dayLabel = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'short' })

/** The last `n` calendar days (Madrid time), oldest first. */
function lastDays(n: number): { day: string; label: string }[] {
  const out: { day: string; label: string }[] = []
  const now = Date.now()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now - i * 86_400_000)
    out.push({ day: dayKey.format(d), label: dayLabel.format(d) })
  }
  return out
}

function bucket(rows: { created_at: string }[], days: { day: string; label: string }[]): DayPoint[] {
  const counts = new Map<string, number>()
  for (const r of rows) {
    const k = dayKey.format(new Date(r.created_at))
    counts.set(k, (counts.get(k) ?? 0) + 1)
  }
  return days.map((d) => ({ ...d, value: counts.get(d.day) ?? 0 }))
}

type Created = { created_at: string }

export async function getInsights(): Promise<Insights> {
  const db = supabaseServer()
  const since = new Date(Date.now() - INSIGHTS_DAYS * 86_400_000).toISOString()
  const since7 = new Date(Date.now() - 7 * 86_400_000).toISOString()

  const count = async (table: string, after?: string) => {
    let q = db.from(table).select('*', { count: 'exact', head: true })
    if (after) q = q.gte('created_at', after)
    const { count: c, error } = await q
    if (error) throw error
    return c ?? 0
  }
  const recent = async <T extends Created>(table: string, columns: string) => {
    const { data, error } = await db.from(table).select(columns).gte('created_at', since).limit(10_000)
    if (error) throw error
    return (data ?? []) as unknown as T[]
  }

  const [
    artists, artists7, albums, albums7, polls, polls7, votes, votes7,
    albumReacts, albumReacts7, pollReacts, pollReacts7, follows, follows7,
    recentProfiles, recentAlbums, recentPolls, recentVotes,
    recentAlbumReacts, recentPollReacts, recentFollows,
    viewedAlbums, viewedPolls, categoryRows,
  ] = await Promise.all([
    count('profiles'), count('profiles', since7),
    count('albums'), count('albums', since7),
    count('polls'), count('polls', since7),
    count('poll_votes'), count('poll_votes', since7),
    count('album_reactions'), count('album_reactions', since7),
    count('poll_reactions'), count('poll_reactions', since7),
    count('follows'), count('follows', since7),
    recent<Created>('profiles', 'created_at'),
    recent<Created>('albums', 'created_at'),
    recent<Created>('polls', 'created_at'),
    recent<Created>('poll_votes', 'created_at'),
    recent<Created & { album_id: string }>('album_reactions', 'created_at, album_id'),
    recent<Created & { poll_id: string }>('poll_reactions', 'created_at, poll_id'),
    recent<Created & { following_id: string }>('follows', 'created_at, following_id'),
    db.from('albums').select('id, title, views_count, profiles!inner(username)').order('views_count', { ascending: false }).limit(5),
    db.from('polls').select('id, title, views_count, profiles!inner(username)').order('views_count', { ascending: false }).limit(5),
    db.from('albums').select('categories').eq('visibility', 'showcase').limit(10_000),
  ])

  const days = lastDays(INSIGHTS_DAYS)
  const uploads = [...recentAlbums, ...recentPolls]
  const reactions = [...recentAlbumReacts, ...recentPollReacts]

  // ---- rankings -----------------------------------------------------------
  type ViewRow = { id: string; title: string; views_count: number; profiles: { username: string } | { username: string }[] | null }
  const uname = (p: ViewRow['profiles']) => (Array.isArray(p) ? p[0]?.username : p?.username) ?? 'unknown'
  if (viewedAlbums.error) throw viewedAlbums.error
  if (viewedPolls.error) throw viewedPolls.error
  const mostViewed: RankedPiece[] = [
    ...((viewedAlbums.data ?? []) as unknown as ViewRow[]).map((r) => ({ id: r.id, kind: 'album' as const, title: r.title, username: uname(r.profiles), value: r.views_count })),
    ...((viewedPolls.data ?? []) as unknown as ViewRow[]).map((r) => ({ id: r.id, kind: 'poll' as const, title: r.title, username: uname(r.profiles), value: r.views_count })),
  ]
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)

  const tally = <K extends string>(rows: Record<K, string>[], key: K) => {
    const m = new Map<string, number>()
    for (const r of rows) m.set(r[key], (m.get(r[key]) ?? 0) + 1)
    return m
  }
  const albumTally = tally(recentAlbumReacts, 'album_id')
  const pollTally = tally(recentPollReacts, 'poll_id')
  const followTally = tally(recentFollows, 'following_id')

  const topIds = (m: Map<string, number>, n: number) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n)
  const topAlbums = topIds(albumTally, 5)
  const topPolls = topIds(pollTally, 5)
  const topFollowed = topIds(followTally, 5)

  const [albumMeta, pollMeta, profileMeta] = await Promise.all([
    topAlbums.length ? db.from('albums').select('id, title, profiles!inner(username)').in('id', topAlbums.map(([id]) => id)) : null,
    topPolls.length ? db.from('polls').select('id, title, profiles!inner(username)').in('id', topPolls.map(([id]) => id)) : null,
    topFollowed.length ? db.from('profiles').select('id, username').in('id', topFollowed.map(([id]) => id)) : null,
  ])
  type MetaRow = { id: string; title: string; profiles: ViewRow['profiles'] }
  const meta = new Map<string, MetaRow>()
  for (const r of [...((albumMeta?.data ?? []) as unknown as MetaRow[]), ...((pollMeta?.data ?? []) as unknown as MetaRow[])]) meta.set(r.id, r)

  const mostReacted: RankedPiece[] = [
    ...topAlbums.map(([id, value]) => ({ id, kind: 'album' as const, value })),
    ...topPolls.map(([id, value]) => ({ id, kind: 'poll' as const, value })),
  ]
    .filter((p) => meta.has(p.id)) // deleted since
    .map((p) => ({ ...p, title: meta.get(p.id)!.title, username: uname(meta.get(p.id)!.profiles) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)

  const usernames = new Map(((profileMeta?.data ?? []) as { id: string; username: string }[]).map((p) => [p.id, p.username]))
  const risingArtists: RankedArtist[] = topFollowed
    .filter(([id]) => usernames.has(id))
    .map(([id, value]) => ({ username: usernames.get(id)!, value }))

  // ---- categories (pieces on show) ----------------------------------------
  if (categoryRows.error) throw categoryRows.error
  const catCounts = new Map<string, number>()
  for (const r of (categoryRows.data ?? []) as { categories: string[] | null }[]) {
    for (const c of r.categories ?? []) if (isCategorySlug(c)) catCounts.set(c, (catCounts.get(c) ?? 0) + 1)
  }
  const categories = CATEGORIES.map((c) => ({ slug: c.slug, label: c.label, value: catCounts.get(c.slug) ?? 0 }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value)

  return {
    totals: {
      artists: { total: artists, last7: artists7 },
      pieces: { total: albums, last7: albums7 },
      polls: { total: polls, last7: polls7 },
      votes: { total: votes, last7: votes7 },
      reactions: { total: albumReacts + pollReacts, last7: albumReacts7 + pollReacts7 },
      follows: { total: follows, last7: follows7 },
    },
    daily: {
      artists: bucket(recentProfiles, days),
      uploads: bucket(uploads, days),
      reactions: bucket(reactions, days),
      votes: bucket(recentVotes, days),
    },
    mostViewed,
    mostReacted,
    risingArtists,
    categories,
    windowStart: days[0].label,
  }
}

