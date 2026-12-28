import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import { getProfileByUserId, supabaseConfigured } from '@/lib/supabase/queries'
import { BackButton } from '@/components/back-button'
import { ProfileForm } from './profile-form'

export const metadata: Metadata = { title: 'Edit profile — Plinth Alley' }

export default async function EditProfilePage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')
  if (!supabaseConfigured()) redirect('/studio')
  const profile = await getProfileByUserId(userId)
  if (!profile) redirect('/onboarding')

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <BackButton fallback="/studio" label="Studio" />
      <div>
        <h1 className="text-4xl">Edit profile</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Help people find you beyond Plinth Alley.{' '}
          <Link href={`/${profile.username}`} className="text-primary-deep underline-offset-2 hover:underline">
            View your portfolio
          </Link>
        </p>
      </div>
      <ProfileForm profile={profile} />
    </div>
  )
}
