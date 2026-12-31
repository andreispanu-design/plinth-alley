'use server'

import { revalidatePath } from 'next/cache'
import { auth } from '@clerk/nextjs/server'
import { supabaseServer } from '@/lib/supabase/server'
import { getProfileByUserId, supabaseConfigured } from '@/lib/supabase/queries'
import { CLOUDINARY_URL_RE, MAX_ALBUM_IMAGES } from '@/lib/constants'
import type { AlbumLayout, Visibility } from '@/types'

type Result = { ok: true } | { ok: false; error: string }

async function ownerOnly(
  table: 'albums' | 'polls',
  id: string,
  userId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { data, error } = await supabaseServer().from(table).select('user_id').eq('id', id).maybeSingle()
  if (error) return { ok: false, error: 'Could not load that.' }
  if (!data || data.user_id !== userId) return { ok: false, error: 'Not found.' }
  return { ok: true }
}

export async function setAlbumVisibility(albumId: string, visibility: Visibility): Promise<Result> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: 'Not signed in.' }
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }
  if (visibility !== 'private' && visibility !== 'showcase') return { ok: false, error: 'Invalid visibility.' }

  const owns = await ownerOnly('albums', albumId, userId)
  if (!owns.ok) return owns

  const { error } = await supabaseServer().from('albums').update({ visibility }).eq('id', albumId)
  if (error) return { ok: false, error: 'Could not update visibility.' }

  revalidatePath('/studio')
  const profile = await getProfileByUserId(userId)
  if (profile) revalidatePath(`/${profile.username}`)
  return { ok: true }
}

export async function setAlbumLayout(albumId: string, layout: AlbumLayout): Promise<Result> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: 'Not signed in.' }
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }
  if (layout !== 'grid' && layout !== 'slider') return { ok: false, error: 'Invalid layout.' }

  const owns = await ownerOnly('albums', albumId, userId)
  if (!owns.ok) return owns

  const { error } = await supabaseServer().from('albums').update({ layout }).eq('id', albumId)
  if (error) return { ok: false, error: 'Could not update layout.' }

  revalidatePath('/studio')
  const profile = await getProfileByUserId(userId)
  if (profile) revalidatePath(`/${profile.username}/albums/${albumId}`)
  return { ok: true }
}

/** Replaces an album's images wholesale with this ordered set — how add/reorder/remove save. */
export async function updateAlbumImages(albumId: string, images: string[]): Promise<Result> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: 'Not signed in.' }
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }
  if (!Array.isArray(images) || images.length < 1 || images.length > MAX_ALBUM_IMAGES) {
    return { ok: false, error: `Keep between 1 and ${MAX_ALBUM_IMAGES} images.` }
  }
  if (!images.every((u) => typeof u === 'string' && CLOUDINARY_URL_RE.test(u))) {
    return { ok: false, error: 'Invalid image.' }
  }

  const owns = await ownerOnly('albums', albumId, userId)
  if (!owns.ok) return owns

  const db = supabaseServer()
  const { error: deleteError } = await db.from('album_images').delete().eq('album_id', albumId)
  if (deleteError) return { ok: false, error: 'Could not update images.' }

  const { error: insertError } = await db
    .from('album_images')
    .insert(images.map((image_url, position) => ({ album_id: albumId, image_url, position })))
  if (insertError) return { ok: false, error: 'Could not save images.' }

  revalidatePath('/')
  revalidatePath('/studio')
  const profile = await getProfileByUserId(userId)
  if (profile) revalidatePath(`/${profile.username}/albums/${albumId}`)
  return { ok: true }
}

/** Also deletes the album's images (on delete cascade on album_images.album_id). */
export async function deleteAlbum(albumId: string): Promise<Result> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: 'Not signed in.' }
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }

  const owns = await ownerOnly('albums', albumId, userId)
  if (!owns.ok) return owns

  const { error } = await supabaseServer().from('albums').delete().eq('id', albumId).eq('user_id', userId)
  if (error) return { ok: false, error: 'Could not delete that album.' }

  revalidatePath('/')
  revalidatePath('/studio')
  const profile = await getProfileByUserId(userId)
  if (profile) revalidatePath(`/${profile.username}`)
  return { ok: true }
}

export async function setPollVisibility(pollId: string, visibility: Visibility): Promise<Result> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: 'Not signed in.' }
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }
  if (visibility !== 'private' && visibility !== 'showcase') return { ok: false, error: 'Invalid visibility.' }

  const owns = await ownerOnly('polls', pollId, userId)
  if (!owns.ok) return owns

  const { error } = await supabaseServer().from('polls').update({ visibility }).eq('id', pollId)
  if (error) return { ok: false, error: 'Could not update visibility.' }

  revalidatePath('/studio')
  const profile = await getProfileByUserId(userId)
  if (profile) revalidatePath(`/${profile.username}`)
  return { ok: true }
}

/** Also deletes its options and votes (on delete cascade). */
export async function deletePoll(pollId: string): Promise<Result> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: 'Not signed in.' }
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }

  const owns = await ownerOnly('polls', pollId, userId)
  if (!owns.ok) return owns

  const { error } = await supabaseServer().from('polls').delete().eq('id', pollId).eq('user_id', userId)
  if (error) return { ok: false, error: 'Could not delete that poll.' }

  revalidatePath('/')
  revalidatePath('/studio')
  const profile = await getProfileByUserId(userId)
  if (profile) revalidatePath(`/${profile.username}`)
  return { ok: true }
}

/** Edit an album's title and description after it's been published. */
export async function updateAlbumDetails(
  albumId: string,
  input: { title: string; description: string }
): Promise<Result> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: 'Not signed in.' }
  if (!supabaseConfigured()) return { ok: false, error: 'Database not connected.' }

  const title = String(input?.title ?? '').trim()
  const description = String(input?.description ?? '').trim()
  if (title.length < 3 || title.length > 120) {
    return { ok: false, error: 'Give it a title between 3 and 120 characters.' }
  }
  if (description.length > 600) return { ok: false, error: 'Description must be 600 characters or fewer.' }

  const owns = await ownerOnly('albums', albumId, userId)
  if (!owns.ok) return owns

  const { error } = await supabaseServer()
    .from('albums')
    .update({ title, description: description || null })
    .eq('id', albumId)
    .eq('user_id', userId)
  if (error) return { ok: false, error: 'Could not save your changes.' }

  revalidatePath('/')
  revalidatePath('/studio')
  const profile = await getProfileByUserId(userId)
  if (profile) revalidatePath(`/${profile.username}`, 'layout')
  return { ok: true }
}
