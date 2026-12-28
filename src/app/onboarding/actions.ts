'use server'

import { redirect } from 'next/navigation'
import { auth, currentUser } from '@clerk/nextjs/server'
import { supabaseServer } from '@/lib/supabase/server'
import {
  RESERVED_USERNAMES,
  USERNAME_RE,
  getProfileByUserId,
  isUsernameTaken,
  supabaseConfigured,
} from '@/lib/supabase/queries'

export type OnboardingState = { error: string | null }

export async function createProfile(
  _prev: OnboardingState,
  formData: FormData
): Promise<OnboardingState> {
  const { userId } = await auth()
  if (!userId) return { error: 'You need to be signed in.' }

  if (!supabaseConfigured()) {
    return { error: 'The database isn’t connected yet. Add the Supabase env vars and apply supabase/schema.sql.' }
  }

  const username = String(formData.get('username') ?? '').trim()
  const bio = String(formData.get('bio') ?? '').trim()

  if (!USERNAME_RE.test(username)) {
    return { error: 'Username must be 3–20 characters, start with a letter, and use only letters, numbers or underscores.' }
  }
  if (RESERVED_USERNAMES.has(username.toLowerCase())) {
    return { error: 'That username is reserved. Try another.' }
  }
  if (bio.length > 160) {
    return { error: 'Bio must be 160 characters or fewer.' }
  }

  // Already onboarded? Send them on.
  if (await getProfileByUserId(userId)) redirect('/studio')

  if (await isUsernameTaken(username)) {
    return { error: `@${username} is taken.` }
  }

  const user = await currentUser()
  // Only keep an avatar the user actually uploaded — Clerk's generated default
  // would otherwise mask our own plinth-glyph fallback.
  const avatarUrl = user?.hasImage ? user.imageUrl : null
  const { error } = await supabaseServer()
    .from('profiles')
    .insert({
      id: userId,
      username,
      bio: bio || null,
      avatar_url: avatarUrl,
    })

  if (error) {
    // 23505 = unique_violation (race on username or id)
    if (error.code === '23505') return { error: `@${username} is taken.` }
    return { error: 'Could not create your profile. Try again.' }
  }

  // New artists go straight to uploading their first piece.
  redirect('/upload/album?welcome=1')
}
