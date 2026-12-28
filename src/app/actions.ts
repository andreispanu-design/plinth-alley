'use server'

import { revalidatePath } from 'next/cache'
import { auth } from '@clerk/nextjs/server'
import { supabaseServer } from '@/lib/supabase/server'
import {
  getProfileByUserId,
  getProfileByUsername,
  isUserSuspended,
  REACTION_KINDS,
  supabaseConfigured,
} from '@/lib/supabase/queries'
import type { ReactionKind } from '@/types'

type VoteResult = { ok: true; alreadyVoted?: boolean } | { ok: false; error: string }
type ReactionResult = { ok: true; active: boolean } | { ok: false; error: string }
type FollowResult = { ok: true; following: boolean } | { ok: false; error: string }

async function revalidateAlbumViews(ownerId: string, albumId: string) {
  revalidatePath('/')
  const profile = await getProfileByUserId(ownerId)
  if (profile) {
    revalidatePath(`/${profile.username}`)
    revalidatePath(`/${profile.username}/albums/${albumId}`)
  }
}

async function revalidatePollViews(ownerId: string, pollId: string) {
  revalidatePath('/')
  const profile = await getProfileByUserId(ownerId)
  if (profile) {
    revalidatePath(`/${profile.username}`)
    revalidatePath(`/${profile.username}/polls/${pollId}`)
  }
}

/**
 * Cast a vote in a poll. One vote per person per poll, enforced by the
 * unique (user_id, poll_id) constraint; the DB trigger bumps votes_count.
 */
export async function castVote(pollId: string, optionId: string): Promise<VoteResult> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: 'Sign in to vote.' }
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }
  if (await isUserSuspended(userId)) return { ok: false, error: 'Your account is suspended.' }

  const db = supabaseServer()

  const { data: poll, error: pollError } = await db
    .from('polls')
    .select('closes_at, user_id')
    .eq('id', pollId)
    .maybeSingle()
  if (pollError) return { ok: false, error: 'Could not load that poll.' }
  if (!poll) return { ok: false, error: 'Poll not found.' }
  if (Date.now() >= new Date(poll.closes_at).getTime()) {
    return { ok: false, error: 'This poll has closed.' }
  }

  const { data: option, error: optionError } = await db
    .from('poll_options')
    .select('id, poll_id')
    .eq('id', optionId)
    .maybeSingle()
  if (optionError) return { ok: false, error: 'Could not load that option.' }
  if (!option || option.poll_id !== pollId) return { ok: false, error: 'Invalid option.' }

  const { error } = await db
    .from('poll_votes')
    .insert({ poll_id: pollId, option_id: optionId, user_id: userId })

  if (error) {
    // 23505 = unique_violation → they've already voted in this poll.
    if (error.code === '23505') return { ok: true, alreadyVoted: true }
    return { ok: false, error: 'Could not record your vote.' }
  }

  await revalidatePollViews(poll.user_id, pollId)
  return { ok: true }
}

/**
 * Toggle a positive reaction. Insert if absent, remove if already there (the
 * unique constraint on each reactions table tells us which).
 */
async function toggleReactionOn(
  table: 'album_reactions' | 'poll_reactions',
  column: 'album_id' | 'poll_id',
  parentTable: 'albums' | 'polls',
  id: string,
  kind: ReactionKind
): Promise<ReactionResult> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: 'Sign in to react.' }
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }
  if (!REACTION_KINDS.includes(kind)) return { ok: false, error: 'Unknown reaction.' }
  if (await isUserSuspended(userId)) return { ok: false, error: 'Your account is suspended.' }

  const db = supabaseServer()

  const { data: parent, error: parentError } = await db
    .from(parentTable)
    .select('user_id, visibility')
    .eq('id', id)
    .maybeSingle()
  if (parentError) return { ok: false, error: 'Could not load that.' }
  // Don't reveal private content to non-owners.
  if (!parent || (parent.visibility !== 'showcase' && parent.user_id !== userId)) {
    return { ok: false, error: 'Not found.' }
  }

  const { error: insertError } = await db.from(table).insert({ [column]: id, user_id: userId, kind })

  if (insertError && insertError.code !== '23505') {
    return { ok: false, error: 'Could not save your reaction.' }
  }

  let active = true
  if (insertError?.code === '23505') {
    const { error: deleteError } = await db
      .from(table)
      .delete()
      .eq(column, id)
      .eq('user_id', userId)
      .eq('kind', kind)
    if (deleteError) return { ok: false, error: 'Could not remove your reaction.' }
    active = false
  }

  if (parentTable === 'albums') await revalidateAlbumViews(parent.user_id, id)
  else await revalidatePollViews(parent.user_id, id)

  return { ok: true, active }
}

export async function toggleAlbumReaction(albumId: string, kind: ReactionKind): Promise<ReactionResult> {
  return toggleReactionOn('album_reactions', 'album_id', 'albums', albumId, kind)
}

export async function togglePollReaction(pollId: string, kind: ReactionKind): Promise<ReactionResult> {
  return toggleReactionOn('poll_reactions', 'poll_id', 'polls', pollId, kind)
}

/**
 * Follow or unfollow another artist. Insert the (follower, following) row, or
 * delete it if it's already there (toggle). Can't follow yourself.
 */
export async function toggleFollow(targetUsername: string): Promise<FollowResult> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: 'Sign in to follow artists.' }
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }
  if (await isUserSuspended(userId)) return { ok: false, error: 'Your account is suspended.' }

  const target = await getProfileByUsername(targetUsername)
  if (!target) return { ok: false, error: 'That profile no longer exists.' }
  if (target.id === userId) return { ok: false, error: "You can't follow yourself." }

  const db = supabaseServer()
  const { error: insertError } = await db
    .from('follows')
    .insert({ follower_id: userId, following_id: target.id })

  let following = true
  if (insertError) {
    if (insertError.code !== '23505') {
      return { ok: false, error: 'Could not follow right now. Try again.' }
    }
    const { error: deleteError } = await db
      .from('follows')
      .delete()
      .eq('follower_id', userId)
      .eq('following_id', target.id)
    if (deleteError) return { ok: false, error: 'Could not unfollow right now. Try again.' }
    following = false
  }

  revalidatePath(`/${target.username}`)
  revalidatePath('/studio')
  return { ok: true, following }
}
