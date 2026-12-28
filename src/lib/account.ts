import { auth } from '@clerk/nextjs/server'
import { getProfileByUserId } from '@/lib/supabase/queries'
import type { Profile } from '@/types'

/**
 * The signed-in user's Clerk id + their Plinth Alley profile row (if they've
 * finished onboarding). `userId` is null when signed out; `profile` is null
 * when signed in but not yet onboarded.
 */
export async function getCurrentAccount(): Promise<{
  userId: string | null
  profile: Profile | null
}> {
  const { userId } = await auth()
  if (!userId) return { userId: null, profile: null }
  const profile = await getProfileByUserId(userId)
  return { userId, profile }
}
