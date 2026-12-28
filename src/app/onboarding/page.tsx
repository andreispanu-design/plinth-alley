import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import { getProfileByUserId, supabaseConfigured } from '@/lib/supabase/queries'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { OnboardingForm } from './onboarding-form'

export const metadata: Metadata = { title: 'Pick your username — Plinth Alley' }

export default async function OnboardingPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  if (supabaseConfigured()) {
    const profile = await getProfileByUserId(userId)
    if (profile) redirect('/studio')
  }

  return (
    <div className="mx-auto max-w-md">
      <Card>
        <CardHeader>
          <h1 className="text-xl font-semibold tracking-tight">Pick your username</h1>
          <p className="text-sm text-muted-foreground">
            One last step before you can post your work and vote.
          </p>
        </CardHeader>
        <CardContent>
          {supabaseConfigured() ? (
            <OnboardingForm />
          ) : (
            <p className="text-sm text-muted-foreground">
              The database isn’t connected yet. Add the Supabase env vars to{' '}
              <code>.env.local</code> and apply <code>supabase/schema.sql</code>, then reload.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
