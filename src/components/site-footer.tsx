'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SignUpButton, useAuth } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { PlinthLogo } from '@/components/plinth-logo'

/**
 * Charcoal footer from the branding canvas. On the homepage it opens with the
 * "Give your art the spotlight." call to action and sits flush under the page.
 */
export function SiteFooter() {
  const isHome = usePathname() === '/'
  const { isSignedIn } = useAuth()

  return (
    <footer className={`bg-foreground text-background ${isHome ? '' : 'mt-20'}`}>
      {isHome ? (
        <div className="container flex max-w-[1152px] flex-wrap items-center justify-between gap-6 pb-10 pt-[72px]">
          <h2 className="max-w-[520px] text-[2.25rem] leading-tight tracking-[-0.02em]">
            Give your art the spotlight.
          </h2>
          {isSignedIn ? (
            <Button asChild size="lg">
              <Link href="/upload/album">Start your portfolio</Link>
            </Button>
          ) : (
            <SignUpButton mode="modal">
              <Button size="lg">Start your portfolio</Button>
            </SignUpButton>
          )}
        </div>
      ) : null}

      <div
        className={`container flex max-w-[1152px] flex-col gap-4 pb-10 text-sm text-[#C9C1B3] sm:flex-row sm:items-center sm:justify-between ${
          isHome ? '' : 'pt-10'
        }`}
      >
        <span className="flex items-center gap-2.5">
          <PlinthLogo tone="dark" className="h-6 w-6" />
          <span>plinth alley</span>
        </span>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/" className="transition-colors hover:text-background">
            Feed
          </Link>
          <Link href="/studio" className="transition-colors hover:text-background">
            Studio
          </Link>
          <Link href="/terms" className="transition-colors hover:text-background">
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  )
}
