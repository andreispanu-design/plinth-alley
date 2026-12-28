import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import { getProfileByUserId, supabaseConfigured } from '@/lib/supabase/queries'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { BackButton } from '@/components/back-button'
import { PlinthLogo } from '@/components/plinth-logo'
import { AlbumForm } from './album-form'

export const metadata: Metadata = { title: 'New album — Plinth Alley' }

export default async function NewAlbumPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  if (!supabaseConfigured()) {
    return (
      <div className="mx-auto max-w-screen-xl">
        <h1 className="text-2xl font-semibold tracking-tight">New album</h1>
        <Card className="mt-4 max-w-4xl">
          <CardContent className="pt-4 text-sm text-muted-foreground">
            The database isn’t connected yet. Add the Supabase env vars and apply{' '}
            <code>supabase/schema.sql</code>, then reload.
          </CardContent>
        </Card>
      </div>
    )
  }

  const profile = await getProfileByUserId(userId)
  if (!profile) redirect('/onboarding')

  return (
    <div className="mx-auto flex max-w-screen-xl flex-col gap-4">
      <BackButton fallback="/studio" label="Studio" />
      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <Card className="max-w-4xl">
          <CardHeader>
            <h1 className="text-xl font-semibold tracking-tight">New album</h1>
            <p className="text-sm text-muted-foreground">
              One or more renders of a design — a single drawing is just an album with one image.
            </p>
          </CardHeader>
          <CardContent>
            <AlbumForm />
          </CardContent>
        </Card>
        <Card className="hidden overflow-hidden xl:block">
          <PlinthLogo className="h-full w-full p-12 text-foreground" />
        </Card>
      </div>
    </div>
  )
}
