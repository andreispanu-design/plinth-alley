import { supabaseServer } from '@/lib/supabase/server'
import { isCategorySlug, type CategorySlug } from '@/lib/constants'
import { normalizeUrl, parseProfileLinks } from '@/lib/links'
import type {
  AdminContentItem,
  Album,
  Author,
  FeedAlbum,
  FeedItem,
  FeedPoll,
  FollowStats,
  Poll,
  PollOption,
  Profile,
  ReactionKind,
  ReactionSummary,
  Visibility,
} from '@/types'

export const REACTION_KINDS: ReactionKind[] = ['like', 'love', 'fire']

export function emptyReactionSummary(): ReactionSummary {
  return { counts: { like: 0, love: 0, fire: 0 }, mine: [] }
}

/**
 * True when the Supabase env vars are present. Pages use this to render a
 * "not configured yet" state instead of throwing while the project is still
 * being set up (see supabase/schema.sql + .env.local).
 */
export function supabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SECRET_KEY
  )
}

// Usernames: 3–20 chars, letters/numbers/underscore, must start with a letter.
export const USERNAME_RE = /^[a-zA-Z][a-zA-Z0-9_]{2,19}$/

// Route segments and words we don't want people claiming as usernames.
export const RESERVED_USERNAMES = new Set([
  'admin', 'api', 'about', 'sign-in', 'sign-up', 'signin', 'signup',
  'studio', 'portfolio', 'garage', 'showroom', 'onboarding', 'settings', 'dashboard', 'feed', 'trending',
  'leaderboard', 'new', 'explore', 'help', 'support', 'terms', 'privacy',
  'upload', 'post', 'posts', 'poll', 'polls', 'album', 'albums', '__clerk',
  'plinth', 'plinthalley', 'plinth-alley', 'artists', 'discover', 'null', 'undefined',
])

// ---------------------------------------------------------------------------
// row shapes + mappers
// ---------------------------------------------------------------------------

type ProfileRow = {
  id: string
  username: string
  avatar_url: string | null
  bio: string | null
  // Optional: some joins (e.g. getFollowing) select a narrower column set.
  links?: unknown
  commissions_open?: boolean | null
  commissions_url?: string | null
  suspended?: boolean | null
  created_at: string
}

const PROFILE_SELECT =
  'id, username, avatar_url, bio, links, commissions_open, commissions_url, suspended, created_at'

type AuthorRow = { username: string; avatar_url: string | null } | null

type AlbumRow = {
  id: string
  user_id: string
  title: string
  description: string | null
  visibility: 'private' | 'showcase'
  layout: 'grid' | 'slider'
  categories: string[] | null
  views_count: number
  created_at: string
}

type AlbumWithAuthorRow = AlbumRow & { profiles: AuthorRow }

type OptionRow = {
  id: string
  option_text: string
  image_url: string | null
  position: number
  votes_count: number
}

type PollRow = {
  id: string
  user_id: string
  title: string
  description: string | null
  visibility: 'private' | 'showcase'
  views_count: number
  closes_at: string
  created_at: string
  poll_options: OptionRow[] | null
}

type PollWithAuthorRow = PollRow & { profiles: AuthorRow }

function toProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    username: row.username,
    avatarUrl: row.avatar_url,
    bio: row.bio,
    links: parseProfileLinks(row.links),
    commissionsOpen: Boolean(row.commissions_open),
    commissionsUrl: row.commissions_url ? normalizeUrl(row.commissions_url) : null,
    suspended: Boolean(row.suspended),
    createdAt: row.created_at,
  }
}

function toAuthor(row: AuthorRow): Author {
  return { username: row?.username ?? 'unknown', avatarUrl: row?.avatar_url ?? null }
}

function toAlbum(row: AlbumRow, images: string[]): Album {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    images,
    visibility: row.visibility,
    layout: row.layout,
    categories: (row.categories ?? []).filter(isCategorySlug),
    viewsCount: row.views_count,
    createdAt: row.created_at,
  }
}

function toFeedAlbum(row: AlbumWithAuthorRow, images: string[], reactions: ReactionSummary): FeedAlbum {
  return {
    ...toAlbum(row, images),
    ownerId: row.user_id,
    author: toAuthor(row.profiles),
    reactions,
  }
}

function toPoll(row: PollRow, myOptionId: string | null): Poll {
  const options: PollOption[] = (row.poll_options ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((o) => ({ id: o.id, label: o.option_text, imageUrl: o.image_url, votes: o.votes_count }))
  return {
    id: row.id,
    question: row.title,
    description: row.description,
    options,
    totalVotes: options.reduce((sum, o) => sum + o.votes, 0),
    myOptionId,
    visibility: row.visibility,
    viewsCount: row.views_count,
    closesAt: row.closes_at,
    isClosed: Date.now() >= new Date(row.closes_at).getTime(),
    createdAt: row.created_at,
  }
}

function toFeedPoll(row: PollWithAuthorRow, myOptionId: string | null, reactions: ReactionSummary): FeedPoll {
  return {
    ...toPoll(row, myOptionId),
    ownerId: row.user_id,
    author: toAuthor(row.profiles),
    reactions,
  }
}

// ---------------------------------------------------------------------------
// profiles
// ---------------------------------------------------------------------------

export async function getProfileByUserId(userId: string): Promise<Profile | null> {
  if (!supabaseConfigured()) return null
  const { data, error } = await supabaseServer()
    .from('profiles')
    .select(PROFILE_SELECT)
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data ? toProfile(data as ProfileRow) : null
}

export async function getProfileByUsername(username: string): Promise<Profile | null> {
  if (!supabaseConfigured()) return null
  const { data, error } = await supabaseServer()
    .from('profiles')
    .select(PROFILE_SELECT)
    .ilike('username', username)
    .maybeSingle()
  if (error) throw error
  return data ? toProfile(data as ProfileRow) : null
}

export async function isUsernameTaken(username: string): Promise<boolean> {
  return (await getProfileByUsername(username)) !== null
}

/** True if this user is currently suspended — checked at every write path. */
export async function isUserSuspended(userId: string): Promise<boolean> {
  if (!supabaseConfigured()) return false
  const { data, error } = await supabaseServer()
    .from('profiles')
    .select('suspended')
    .eq('id', userId)
    .maybeSingle()
  if (error) {
    console.warn('isUserSuspended:', error.message)
    return false
  }
  return Boolean((data as { suspended: boolean } | null)?.suspended)
}

// ---------------------------------------------------------------------------
// follows
// ---------------------------------------------------------------------------

/** Profiles this user follows, newest first. Empty if the table isn't there yet. */
export async function getFollowing(followerId: string): Promise<Profile[]> {
  if (!supabaseConfigured()) return []
  const { data, error } = await supabaseServer()
    .from('follows')
    .select('created_at, profiles!following_id(id, username, avatar_url, bio, created_at)')
    .eq('follower_id', followerId)
    .order('created_at', { ascending: false })
  if (error) {
    console.warn('getFollowing:', error.message)
    return []
  }
  const rows = data as unknown as { profiles: ProfileRow | ProfileRow[] | null }[]
  return rows
    .map((row) => (Array.isArray(row.profiles) ? row.profiles[0] : row.profiles))
    .filter((p): p is ProfileRow => Boolean(p))
    .map(toProfile)
}

/** Follower / following counts for a profile. Zeros if the table isn't there yet. */
export async function getFollowStats(profileId: string): Promise<FollowStats> {
  if (!supabaseConfigured()) return { followers: 0, following: 0 }
  const db = supabaseServer()
  const [followers, following] = await Promise.all([
    db.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', profileId),
    db.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', profileId),
  ])
  return { followers: followers.count ?? 0, following: following.count ?? 0 }
}

/** Of the given profile ids, which ones the viewer follows. Empty if signed out. */
export async function getFollowedIds(
  viewerUserId: string | null,
  targetIds: string[]
): Promise<Set<string>> {
  if (!viewerUserId || targetIds.length === 0) return new Set()
  const { data, error } = await supabaseServer()
    .from('follows')
    .select('following_id')
    .eq('follower_id', viewerUserId)
    .in('following_id', targetIds)
  if (error) {
    console.warn('getFollowedIds:', error.message)
    return new Set()
  }
  return new Set((data as { following_id: string }[]).map((r) => r.following_id))
}

export async function isFollowing(followerId: string, followingId: string): Promise<boolean> {
  const { data, error } = await supabaseServer()
    .from('follows')
    .select('follower_id')
    .eq('follower_id', followerId)
    .eq('following_id', followingId)
    .maybeSingle()
  if (error) {
    console.warn('isFollowing:', error.message)
    return false
  }
  return Boolean(data)
}

// ---------------------------------------------------------------------------
// reactions
// ---------------------------------------------------------------------------

async function getReactions(
  table: 'album_reactions' | 'poll_reactions',
  column: 'album_id' | 'poll_id',
  ids: string[],
  viewerUserId: string | null
): Promise<Map<string, ReactionSummary>> {
  const map = new Map<string, ReactionSummary>()
  for (const id of ids) map.set(id, emptyReactionSummary())
  if (ids.length === 0) return map

  const { data, error } = await supabaseServer().from(table).select(`${column}, kind, user_id`).in(column, ids)
  if (error) {
    console.warn(`${table}:`, error.message)
    return map
  }
  for (const row of data as Record<string, string>[]) {
    const summary = map.get(row[column])
    const kind = row.kind as ReactionKind
    if (!summary || !REACTION_KINDS.includes(kind)) continue
    summary.counts[kind] += 1
    if (viewerUserId && row.user_id === viewerUserId) summary.mine.push(kind)
  }
  return map
}

const getAlbumReactions = (ids: string[], viewerUserId: string | null) =>
  getReactions('album_reactions', 'album_id', ids, viewerUserId)

const getPollReactions = (ids: string[], viewerUserId: string | null) =>
  getReactions('poll_reactions', 'poll_id', ids, viewerUserId)

// ---------------------------------------------------------------------------
// albums
// ---------------------------------------------------------------------------

const ALBUM_SELECT = 'id, user_id, title, description, visibility, layout, categories, views_count, created_at'
const ALBUM_WITH_AUTHOR = `${ALBUM_SELECT}, profiles!inner(username, avatar_url)`

/** Fill in each album's ordered images from album_images (mutates in place). */
async function attachAlbumImages(albums: { id: string; images: string[] }[]): Promise<void> {
  if (albums.length === 0) return
  const { data, error } = await supabaseServer()
    .from('album_images')
    .select('album_id, image_url, position')
    .in('album_id', albums.map((a) => a.id))
  if (error) {
    console.warn('attachAlbumImages:', error.message)
    return
  }
  const byAlbum = new Map<string, { image_url: string; position: number }[]>()
  for (const row of data as { album_id: string; image_url: string; position: number }[]) {
    const arr = byAlbum.get(row.album_id) ?? []
    arr.push(row)
    byAlbum.set(row.album_id, arr)
  }
  for (const album of albums) {
    const rows = byAlbum.get(album.id) ?? []
    album.images = rows.slice().sort((a, b) => a.position - b.position).map((r) => r.image_url)
  }
}

/** Every album this author has, newest first — the full Studio library. */
export async function getOwnAlbums(userId: string): Promise<Album[]> {
  if (!supabaseConfigured()) return []
  const { data, error } = await supabaseServer()
    .from('albums')
    .select(ALBUM_SELECT)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  const albums = (data as AlbumRow[]).map((row) => toAlbum(row, []))
  await attachAlbumImages(albums)
  return albums
}

/** Only this author's showcase albums — the public portfolio grid. */
export async function getShowcaseAlbums(userId: string): Promise<Album[]> {
  if (!supabaseConfigured()) return []
  const { data, error } = await supabaseServer()
    .from('albums')
    .select(ALBUM_SELECT)
    .eq('user_id', userId)
    .eq('visibility', 'showcase')
    .order('created_at', { ascending: false })
  if (error) throw error
  const albums = (data as AlbumRow[]).map((row) => toAlbum(row, []))
  await attachAlbumImages(albums)
  return albums
}

/** One album by id, with its author + reactions. Caller decides what to do with a private one. */
export async function getAlbumById(
  albumId: string,
  viewerUserId: string | null
): Promise<FeedAlbum | null> {
  if (!supabaseConfigured()) return null
  const { data, error } = await supabaseServer()
    .from('albums')
    .select(ALBUM_WITH_AUTHOR)
    .eq('id', albumId)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  const row = data as unknown as AlbumWithAuthorRow
  const reactions = await getAlbumReactions([albumId], viewerUserId)
  const album = toFeedAlbum(row, [], reactions.get(albumId) ?? emptyReactionSummary())
  await attachAlbumImages([album])
  return album
}

export async function incrementAlbumViews(albumId: string): Promise<void> {
  if (!supabaseConfigured()) return
  const { error } = await supabaseServer().rpc('increment_album_views', { album_id: albumId })
  if (error) console.warn('incrementAlbumViews:', error.message)
}

// ---------------------------------------------------------------------------
// polls
// ---------------------------------------------------------------------------

const POLL_OPTIONS_EMBED = 'poll_options(id, option_text, image_url, position, votes_count)'
const POLL_SELECT = `id, user_id, title, description, visibility, views_count, closes_at, created_at, ${POLL_OPTIONS_EMBED}`
const POLL_WITH_AUTHOR = `${POLL_SELECT}, profiles!inner(username, avatar_url)`

/** Which option (if any) this viewer picked, across the given polls. */
async function getMyVotes(pollIds: string[], viewerUserId: string | null): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  if (!viewerUserId || pollIds.length === 0) return map
  const { data, error } = await supabaseServer()
    .from('poll_votes')
    .select('poll_id, option_id')
    .eq('user_id', viewerUserId)
    .in('poll_id', pollIds)
  if (error) throw error
  for (const row of data as { poll_id: string; option_id: string }[]) {
    map.set(row.poll_id, row.option_id)
  }
  return map
}

/** Every poll this author has, newest first — the full Studio library. */
export async function getOwnPolls(userId: string): Promise<Poll[]> {
  if (!supabaseConfigured()) return []
  const { data, error } = await supabaseServer()
    .from('polls')
    .select(POLL_SELECT)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  const rows = data as unknown as PollRow[]
  const myVotes = await getMyVotes(rows.map((r) => r.id), userId)
  return rows.map((row) => toPoll(row, myVotes.get(row.id) ?? null))
}

/** Only this author's showcase polls — the public portfolio grid. */
export async function getShowcasePolls(userId: string): Promise<Poll[]> {
  if (!supabaseConfigured()) return []
  const { data, error } = await supabaseServer()
    .from('polls')
    .select(POLL_SELECT)
    .eq('user_id', userId)
    .eq('visibility', 'showcase')
    .order('created_at', { ascending: false })
  if (error) throw error
  const rows = data as unknown as PollRow[]
  return rows.map((row) => toPoll(row, null))
}

/** One poll by id, with its author + reactions + the viewer's vote resolved. */
export async function getPollById(
  pollId: string,
  viewerUserId: string | null
): Promise<FeedPoll | null> {
  if (!supabaseConfigured()) return null
  const { data, error } = await supabaseServer()
    .from('polls')
    .select(POLL_WITH_AUTHOR)
    .eq('id', pollId)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  const row = data as unknown as PollWithAuthorRow
  const [myVotes, reactions] = await Promise.all([
    getMyVotes([pollId], viewerUserId),
    getPollReactions([pollId], viewerUserId),
  ])
  return toFeedPoll(row, myVotes.get(pollId) ?? null, reactions.get(pollId) ?? emptyReactionSummary())
}

export async function incrementPollViews(pollId: string): Promise<void> {
  if (!supabaseConfigured()) return
  const { error } = await supabaseServer().rpc('increment_poll_views', { poll_id: pollId })
  if (error) console.warn('incrementPollViews:', error.message)
}

// ---------------------------------------------------------------------------
// feed
// ---------------------------------------------------------------------------

function sortByCreatedDesc<T extends { createdAt: string }>(items: T[]): T[] {
  return items.slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

/** Ids of currently-suspended profiles — used to keep them out of public discovery. */
async function getSuspendedUserIds(): Promise<string[]> {
  const { data, error } = await supabaseServer().from('profiles').select('id').eq('suspended', true)
  if (error) {
    console.warn('getSuspendedUserIds:', error.message)
    return []
  }
  return (data as { id: string }[]).map((r) => r.id)
}

/** The home feed — everyone's showcase albums and polls, newest first, mixed. */
export async function getFeed(
  viewerUserId: string | null,
  { category = null, limit = 40 }: { category?: CategorySlug | null; limit?: number } = {}
): Promise<FeedItem[]> {
  if (!supabaseConfigured()) return []
  const db = supabaseServer()
  const suspendedIds = await getSuspendedUserIds()

  let albumQuery = db
    .from('albums')
    .select(ALBUM_WITH_AUTHOR)
    .eq('visibility', 'showcase')
    .order('created_at', { ascending: false })
    .limit(limit)
  let pollQuery = db
    .from('polls')
    .select(POLL_WITH_AUTHOR)
    .eq('visibility', 'showcase')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (suspendedIds.length > 0) {
    albumQuery = albumQuery.not('user_id', 'in', `(${suspendedIds.join(',')})`)
    pollQuery = pollQuery.not('user_id', 'in', `(${suspendedIds.join(',')})`)
  }
  // Categories belong to artwork only, so a category filter leaves polls out.
  if (category) albumQuery = albumQuery.contains('categories', [category])
  pollQuery = category ? pollQuery.limit(0) : pollQuery

  const [albumRes, pollRes] = await Promise.all([albumQuery, pollQuery])
  if (albumRes.error) throw albumRes.error
  if (pollRes.error) throw pollRes.error

  const albumRows = albumRes.data as unknown as AlbumWithAuthorRow[]
  const pollRows = pollRes.data as unknown as PollWithAuthorRow[]

  const [albumReactions, pollReactions, myVotes] = await Promise.all([
    getAlbumReactions(albumRows.map((r) => r.id), viewerUserId),
    getPollReactions(pollRows.map((r) => r.id), viewerUserId),
    getMyVotes(pollRows.map((r) => r.id), viewerUserId),
  ])

  const albums = albumRows.map((row) =>
    toFeedAlbum(row, [], albumReactions.get(row.id) ?? emptyReactionSummary())
  )
  await attachAlbumImages(albums)

  const items: FeedItem[] = [
    ...albums.map((album): FeedItem => ({ kind: 'album', album })),
    ...pollRows.map(
      (row): FeedItem => ({
        kind: 'poll',
        poll: toFeedPoll(row, myVotes.get(row.id) ?? null, pollReactions.get(row.id) ?? emptyReactionSummary()),
      })
    ),
  ]

  return sortByCreatedDesc(items.map((it) => ({ it, createdAt: it.kind === 'album' ? it.album.createdAt : it.poll.createdAt })))
    .slice(0, limit)
    .map(({ it }) => it)
}

/** Other showcase content by the same author, for the "more from" strip. */
export async function getMoreFromAuthor(
  userId: string,
  exclude: { kind: 'album' | 'poll'; id: string },
  limit = 6
): Promise<FeedItem[]> {
  if (!supabaseConfigured()) return []
  const db = supabaseServer()

  let albumQuery = db
    .from('albums')
    .select(ALBUM_WITH_AUTHOR)
    .eq('user_id', userId)
    .eq('visibility', 'showcase')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (exclude.kind === 'album') albumQuery = albumQuery.neq('id', exclude.id)

  let pollQuery = db
    .from('polls')
    .select(POLL_WITH_AUTHOR)
    .eq('user_id', userId)
    .eq('visibility', 'showcase')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (exclude.kind === 'poll') pollQuery = pollQuery.neq('id', exclude.id)

  const [albumRes, pollRes] = await Promise.all([albumQuery, pollQuery])
  if (albumRes.error) throw albumRes.error
  if (pollRes.error) throw pollRes.error

  const albumRows = albumRes.data as unknown as AlbumWithAuthorRow[]
  const pollRows = pollRes.data as unknown as PollWithAuthorRow[]

  const albums = albumRows.map((row) => toFeedAlbum(row, [], emptyReactionSummary()))
  await attachAlbumImages(albums)

  const items: FeedItem[] = [
    ...albums.map((album): FeedItem => ({ kind: 'album', album })),
    ...pollRows.map((row): FeedItem => ({ kind: 'poll', poll: toFeedPoll(row, null, emptyReactionSummary()) })),
  ]

  return sortByCreatedDesc(items.map((it) => ({ it, createdAt: it.kind === 'album' ? it.album.createdAt : it.poll.createdAt })))
    .slice(0, limit)
    .map(({ it }) => it)
}

// ---------------------------------------------------------------------------
// admin — every profile / every piece of content, regardless of visibility
// ---------------------------------------------------------------------------

/** Every profile, newest first. Email is attached separately from Clerk. */
export async function getAllProfilesForAdmin(): Promise<Profile[]> {
  if (!supabaseConfigured()) return []
  const { data, error } = await supabaseServer()
    .from('profiles')
    .select(PROFILE_SELECT)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data as ProfileRow[]).map(toProfile)
}

/** Every album + poll across every user, any visibility — the moderation table. */
export async function getAllContentForAdmin(): Promise<AdminContentItem[]> {
  if (!supabaseConfigured()) return []
  const db = supabaseServer()

  const [albumRes, pollRes] = await Promise.all([
    db
      .from('albums')
      .select('id, title, visibility, created_at, profiles!inner(username)')
      .order('created_at', { ascending: false }),
    db
      .from('polls')
      .select('id, title, visibility, created_at, profiles!inner(username)')
      .order('created_at', { ascending: false }),
  ])
  if (albumRes.error) throw albumRes.error
  if (pollRes.error) throw pollRes.error

  type Row = { id: string; title: string; visibility: Visibility; created_at: string; profiles: { username: string } | null }

  const toItem = (kind: AdminContentItem['kind']) => (row: Row): AdminContentItem => ({
    kind,
    id: row.id,
    title: row.title,
    ownerUsername: row.profiles?.username ?? 'unknown',
    visibility: row.visibility,
    createdAt: row.created_at,
  })

  const items = [
    ...(albumRes.data as unknown as Row[]).map(toItem('album')),
    ...(pollRes.data as unknown as Row[]).map(toItem('poll')),
  ]
  return sortByCreatedDesc(items)
}

// ---------------------------------------------------------------------------
// sitemap — every publicly reachable URL (non-suspended profiles, showcase content)
// ---------------------------------------------------------------------------

export async function getSitemapData(): Promise<{
  usernames: string[]
  albums: { username: string; id: string; createdAt: string }[]
  polls: { username: string; id: string; createdAt: string }[]
}> {
  const empty = { usernames: [], albums: [], polls: [] }
  if (!supabaseConfigured()) return empty
  const db = supabaseServer()

  const [profilesRes, albumsRes, pollsRes] = await Promise.all([
    db.from('profiles').select('username').eq('suspended', false),
    db
      .from('albums')
      .select('id, created_at, profiles!inner(username, suspended)')
      .eq('visibility', 'showcase'),
    db
      .from('polls')
      .select('id, created_at, profiles!inner(username, suspended)')
      .eq('visibility', 'showcase'),
  ])
  if (profilesRes.error || albumsRes.error || pollsRes.error) return empty

  type ContentRow = { id: string; created_at: string; profiles: { username: string; suspended: boolean } | null }

  const usernames = (profilesRes.data as { username: string }[]).map((r) => r.username)

  const toEntry = (row: ContentRow) => ({
    username: row.profiles?.username ?? '',
    id: row.id,
    createdAt: row.created_at,
  })
  const notSuspended = (row: ContentRow) => Boolean(row.profiles && !row.profiles.suspended)

  const albums = (albumsRes.data as unknown as ContentRow[]).filter(notSuspended).map(toEntry)
  const polls = (pollsRes.data as unknown as ContentRow[]).filter(notSuspended).map(toEntry)

  return { usernames, albums, polls }
}
