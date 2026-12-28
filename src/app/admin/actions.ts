'use server'

import { revalidatePath } from 'next/cache'
import { auth, clerkClient } from '@clerk/nextjs/server'
import { supabaseServer } from '@/lib/supabase/server'
import { supabaseConfigured } from '@/lib/supabase/queries'
import { isAdminUserId } from '@/lib/admin'

type Result = { ok: true } | { ok: false; error: string }

async function requireAdmin(): Promise<{ ok: true; userId: string } | { ok: false; error: string }> {
  const { userId } = await auth()
  if (!isAdminUserId(userId)) return { ok: false, error: 'Not authorized.' }
  return { ok: true, userId: userId! }
}

/** Sets the in-app suspension flag (source of truth for enforcement) and
 * best-effort bans/unbans the Clerk account so they also can't sign in. */
export async function adminSetSuspended(targetUserId: string, suspended: boolean): Promise<Result> {
  const gate = await requireAdmin()
  if (!gate.ok) return gate
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }
  if (suspended && targetUserId === gate.userId) {
    return { ok: false, error: "You can't suspend your own account." }
  }

  const { error } = await supabaseServer().from('profiles').update({ suspended }).eq('id', targetUserId)
  if (error) return { ok: false, error: 'Could not update that account.' }

  try {
    if (suspended) await (await clerkClient()).users.banUser(targetUserId)
    else await (await clerkClient()).users.unbanUser(targetUserId)
  } catch (e) {
    console.warn('adminSetSuspended: Clerk ban toggle failed:', e)
  }

  revalidatePath('/admin')
  revalidatePath('/')
  return { ok: true }
}

/** Deletes the account (cascades to their albums/polls/votes/reactions/follows)
 * and best-effort deletes the Clerk account so they can't just sign back in. */
export async function adminDeleteUser(targetUserId: string): Promise<Result> {
  const gate = await requireAdmin()
  if (!gate.ok) return gate
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }
  if (targetUserId === gate.userId) return { ok: false, error: "You can't delete your own account." }

  const { error } = await supabaseServer().from('profiles').delete().eq('id', targetUserId)
  if (error) return { ok: false, error: 'Could not delete that account.' }

  try {
    await (await clerkClient()).users.deleteUser(targetUserId)
  } catch (e) {
    console.warn('adminDeleteUser: Clerk delete failed:', e)
  }

  revalidatePath('/admin')
  revalidatePath('/')
  return { ok: true }
}

export async function adminDeleteAlbum(albumId: string): Promise<Result> {
  const gate = await requireAdmin()
  if (!gate.ok) return gate
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }

  const { error } = await supabaseServer().from('albums').delete().eq('id', albumId)
  if (error) return { ok: false, error: 'Could not delete that album.' }

  revalidatePath('/admin')
  revalidatePath('/')
  return { ok: true }
}

export async function adminDeletePoll(pollId: string): Promise<Result> {
  const gate = await requireAdmin()
  if (!gate.ok) return gate
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }

  const { error } = await supabaseServer().from('polls').delete().eq('id', pollId)
  if (error) return { ok: false, error: 'Could not delete that poll.' }

  revalidatePath('/admin')
  revalidatePath('/')
  return { ok: true }
}
