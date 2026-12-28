'use server'

import { revalidatePath } from 'next/cache'
import { auth } from '@clerk/nextjs/server'
import { supabaseServer } from '@/lib/supabase/server'
import { getProfileByUserId, supabaseConfigured } from '@/lib/supabase/queries'
import { MAX_LINK_LABEL, MAX_PROFILE_LINKS, displayUrl, normalizeUrl } from '@/lib/links'
import type { ProfileLink } from '@/types'

export type ProfileFormState = { error: string | null; saved: boolean }

export async function updateProfile(_prev: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  const { userId } = await auth()
  if (!userId) return { error: 'You need to be signed in.', saved: false }
  if (!supabaseConfigured()) return { error: 'The database isn’t connected yet.', saved: false }

  const profile = await getProfileByUserId(userId)
  if (!profile) return { error: 'Finish setting up your profile first.', saved: false }
  if (profile.suspended) return { error: 'Your account is suspended.', saved: false }

  const bio = String(formData.get('bio') ?? '').trim()
  if (bio.length > 160) return { error: 'Bio must be 160 characters or fewer.', saved: false }

  const commissionsOpen = formData.get('commissionsOpen') === 'on'
  const rawCommissions = String(formData.get('commissionsUrl') ?? '').trim()
  const commissionsUrl = rawCommissions ? normalizeUrl(rawCommissions) : null
  if (rawCommissions && !commissionsUrl) {
    return { error: 'That commissions link doesn’t look like a web address.', saved: false }
  }

  const labels = formData.getAll('linkLabel').map((v) => String(v).trim())
  const urls = formData.getAll('linkUrl').map((v) => String(v).trim())
  const links: ProfileLink[] = []
  for (let i = 0; i < Math.max(labels.length, urls.length); i++) {
    const label = labels[i] ?? ''
    const rawUrl = urls[i] ?? ''
    if (!label && !rawUrl) continue
    if (!rawUrl) return { error: `Link “${label}” needs a web address.`, saved: false }
    const url = normalizeUrl(rawUrl)
    if (!url) return { error: `“${rawUrl}” doesn’t look like a web address.`, saved: false }
    if (label.length > MAX_LINK_LABEL) {
      return { error: `Link labels must be ${MAX_LINK_LABEL} characters or fewer.`, saved: false }
    }
    links.push({ label: label || displayUrl(url).split('/')[0], url })
  }
  if (links.length > MAX_PROFILE_LINKS) {
    return { error: `You can add up to ${MAX_PROFILE_LINKS} links.`, saved: false }
  }

  const { error } = await supabaseServer()
    .from('profiles')
    .update({
      bio: bio || null,
      links,
      commissions_open: commissionsOpen,
      commissions_url: commissionsUrl,
    })
    .eq('id', userId)
  if (error) return { error: 'Could not save your profile. Try again.', saved: false }

  // The artist card appears on every piece, so refresh the whole portfolio subtree.
  revalidatePath(`/${profile.username}`, 'layout')
  revalidatePath('/studio')
  return { error: null, saved: true }
}
