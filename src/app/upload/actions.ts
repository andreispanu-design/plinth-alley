'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { auth } from '@clerk/nextjs/server'
import { supabaseServer } from '@/lib/supabase/server'
import { getProfileByUserId, supabaseConfigured } from '@/lib/supabase/queries'
import { CLOUDINARY_URL_RE, MAX_ALBUM_IMAGES, MAX_CATEGORIES, isCategorySlug } from '@/lib/constants'
import type { AlbumLayout } from '@/types'

export type UploadState = { error: string | null }

/** Parse a JSON array of Cloudinary URLs from a hidden field; null if invalid. */
function parseImages(raw: FormDataEntryValue | null): string[] | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(String(raw ?? '[]'))
  } catch {
    return null
  }
  if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > MAX_ALBUM_IMAGES) return null
  const urls = parsed.map((u) => String(u).trim())
  if (!urls.every((u) => CLOUDINARY_URL_RE.test(u))) return null
  return urls
}

// ---------------------------------------------------------------------------
// album — one or more images, no poll
// ---------------------------------------------------------------------------

export async function createAlbum(_prev: UploadState, formData: FormData): Promise<UploadState> {
  const { userId } = await auth()
  if (!userId) return { error: 'You need to be signed in.' }
  if (!supabaseConfigured()) return { error: 'The database isn’t connected yet.' }

  const profile = await getProfileByUserId(userId)
  if (!profile) redirect('/onboarding')
  if (profile.suspended) return { error: 'Your account is suspended.' }

  const title = String(formData.get('title') ?? '').trim()
  const description = String(formData.get('description') ?? '').trim()
  const images = parseImages(formData.get('imagesJson'))
  const layout: AlbumLayout = String(formData.get('layout')) === 'grid' ? 'grid' : 'slider'
  const categories = [...new Set(formData.getAll('categories').map(String))].filter(isCategorySlug)

  if (title.length < 3 || title.length > 120) {
    return { error: 'Give it a title between 3 and 120 characters.' }
  }
  if (description.length > 600) {
    return { error: 'Description must be 600 characters or fewer.' }
  }
  if (!images) {
    return { error: `Add between 1 and ${MAX_ALBUM_IMAGES} images.` }
  }
  if (categories.length < 1 || categories.length > MAX_CATEGORIES) {
    return { error: `Pick between 1 and ${MAX_CATEGORIES} categories.` }
  }

  const db = supabaseServer()
  const { data: album, error } = await db
    .from('albums')
    .insert({ user_id: userId, title, description: description || null, layout, categories })
    .select('id')
    .single()
  if (error || !album) return { error: 'Could not save your album. Try again.' }

  const { error: imagesError } = await db
    .from('album_images')
    .insert(images.map((image_url, position) => ({ album_id: album.id, image_url, position })))
  if (imagesError) {
    await db.from('albums').delete().eq('id', album.id)
    return { error: 'Could not save your images. Try again.' }
  }

  revalidatePath('/')
  revalidatePath('/studio')
  revalidatePath(`/${profile.username}`)
  redirect(`/${profile.username}/albums/${album.id}?created=album`)
}

// ---------------------------------------------------------------------------
// poll — 2–4 pieces, community votes a direction
// ---------------------------------------------------------------------------

type OptionInput = { label: string; imageUrl: string }

export async function createPoll(_prev: UploadState, formData: FormData): Promise<UploadState> {
  const { userId } = await auth()
  if (!userId) return { error: 'You need to be signed in.' }
  if (!supabaseConfigured()) return { error: 'The database isn’t connected yet.' }

  const profile = await getProfileByUserId(userId)
  if (!profile) redirect('/onboarding')
  if (profile.suspended) return { error: 'Your account is suspended.' }

  const question = String(formData.get('question') ?? '').trim()
  const description = String(formData.get('description') ?? '').trim()

  if (question.length < 5 || question.length > 160) {
    return { error: 'The poll question should be 5–160 characters.' }
  }
  if (description.length > 600) {
    return { error: 'Description must be 600 characters or fewer.' }
  }

  let options: OptionInput[]
  try {
    options = JSON.parse(String(formData.get('optionsJson') ?? '[]'))
  } catch {
    return { error: 'Something went wrong with the options. Reload and try again.' }
  }

  if (!Array.isArray(options) || options.length < 2 || options.length > 4) {
    return { error: 'Add between 2 and 4 options.' }
  }
  for (const o of options) {
    if (!o || typeof o.label !== 'string' || o.label.trim().length < 1 || o.label.length > 60) {
      return { error: 'Every option needs a short label (1–60 characters).' }
    }
    if (typeof o.imageUrl !== 'string' || !CLOUDINARY_URL_RE.test(o.imageUrl)) {
      return { error: 'Every option needs an uploaded image.' }
    }
  }

  const db = supabaseServer()

  const { data: poll, error: pollError } = await db
    .from('polls')
    .insert({ user_id: userId, title: question, description: description || null })
    .select('id')
    .single()
  if (pollError || !poll) return { error: 'Could not create the poll. Try again.' }

  const { error: optionsError } = await db.from('poll_options').insert(
    options.map((o, i) => ({
      poll_id: poll.id,
      option_text: o.label.trim(),
      image_url: o.imageUrl,
      position: i,
    }))
  )
  if (optionsError) {
    await db.from('polls').delete().eq('id', poll.id)
    return { error: 'Could not save the options. Try again.' }
  }

  revalidatePath('/')
  revalidatePath('/studio')
  revalidatePath(`/${profile.username}`)
  redirect(`/${profile.username}/polls/${poll.id}?created=poll`)
}
