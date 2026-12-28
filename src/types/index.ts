import type { CategorySlug } from '@/lib/constants'

export type Visibility = 'private' | 'showcase'
export type AlbumLayout = 'grid' | 'slider'

export interface ProfileLink {
  label: string
  /** Always an absolute http(s) URL — see normalizeUrl in src/lib/links.ts. */
  url: string
}

export interface Profile {
  id: string
  username: string
  avatarUrl: string | null
  bio: string | null
  /** Up to 5 outbound links (website, shop, socials …). */
  links: ProfileLink[]
  commissionsOpen: boolean
  commissionsUrl: string | null
  /** Set by an admin. Blocked from posting/voting/reacting; hidden from the feed + portfolio. */
  suspended: boolean
  createdAt: string
}

export interface Author {
  username: string
  avatarUrl: string | null
}

export interface FollowStats {
  followers: number
  following: number
}

/** Positive-only reaction kinds. No downvote by design. */
export type ReactionKind = 'like' | 'love' | 'fire'

/** Reaction tallies for a piece of content, plus which ones the viewer left. */
export interface ReactionSummary {
  counts: Record<ReactionKind, number>
  mine: ReactionKind[]
}

/**
 * The only "artwork" content type. Holds its images directly — a single
 * drawing is just a one-image album. Never contains a poll.
 */
export interface Album {
  id: string
  title: string
  description: string | null
  /** Ordered, always at least one. images[0] is the cover. */
  images: string[]
  visibility: Visibility
  /** How the album's own page displays its images. */
  layout: AlbumLayout
  /** 0–3 slugs from CATEGORIES (src/lib/constants.ts). */
  categories: CategorySlug[]
  viewsCount: number
  createdAt: string
}

/** An album plus its author + reactions — feed, portfolio, and its own page. */
export interface FeedAlbum extends Album {
  ownerId: string
  author: Author
  reactions: ReactionSummary
}

/** One choice in a poll — a piece the community votes between. */
export interface PollOption {
  id: string
  label: string
  imageUrl: string | null
  votes: number
}

/** A poll: the artist asking which direction to take. Independent of albums. */
export interface Poll {
  id: string
  question: string
  description: string | null
  options: PollOption[]
  totalVotes: number
  /** The current viewer's chosen option, if they've voted. */
  myOptionId: string | null
  visibility: Visibility
  viewsCount: number
  /** ISO timestamp — polls run 24h from creation. */
  closesAt: string
  /** now() >= closesAt at the time this was loaded. */
  isClosed: boolean
  createdAt: string
}

/** A poll plus its author + reactions — feed, portfolio, and its own page. */
export interface FeedPoll extends Poll {
  ownerId: string
  author: Author
  reactions: ReactionSummary
}

/** A feed entry — either an album or a poll. */
export type FeedItem =
  | { kind: 'album'; album: FeedAlbum }
  | { kind: 'poll'; poll: FeedPoll }

/** One row in the admin content-moderation table — any album or poll, any owner, any visibility. */
export interface AdminContentItem {
  kind: 'album' | 'poll'
  id: string
  title: string
  ownerUsername: string
  visibility: Visibility
  createdAt: string
}
