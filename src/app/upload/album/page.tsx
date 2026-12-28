import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import { getProfileByUserId, supabaseConfigured } from '@/lib/supabase/queries'
import { Card, CardContent } from '@/components/ui/card'
import { BackButton } from '@/components/back-button'
import { AlbumForm } from './album-form'

export const metadata: Metadata = { title: 'New album — Plinth Alley' }

type Props = { searchParams: Promise<{ welcome?: string }> }

export default async function NewAlbumPage({ searchParams }: Props) {
  const welcome = (await searchParams).welcome === '1'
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
    <div className="mx-auto flex max-w-screen-xl flex-col gap-5">
      {welcome ? (
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl tracking-[-0.02em]">Welcome, @{profile.username}</h1>
            <p className="mt-1.5 text-muted-foreground">
              Let’s get your first piece on the plinth. One image is fine, or upload a whole series.
            </p>
          </div>
          <Link href="/studio" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            Skip for now
          </Link>
        </div>
      ) : (
        <>
          <BackButton fallback="/studio" label="Studio" />
          <div>
            <h1 className="text-3xl tracking-[-0.02em]">New album</h1>
            <p className="mt-1.5 text-muted-foreground">
              Upload one piece or a whole series — a single piece is just an album with one image.
            </p>
          </div>
        </>
      )}
      <AlbumForm />
      <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
        We store a resized copy (up to 2400px), strip hidden photo data such as location, and tell AI
        crawlers your work is off limits. For extra protection, you can run images through{' '}
        <a href="https://glaze.cs.uchicago.edu/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">Glaze</a>{' '}
        or{' '}
        <a href="https://nightshade.cs.uchicago.edu/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">Nightshade</a>{' '}
        before uploading.{' '}
        <Link href="/terms#no-ai" className="underline underline-offset-2 hover:text-foreground">How we protect your art</Link>
      </p>
    </div>
  )
}
