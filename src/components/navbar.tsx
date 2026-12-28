import Link from 'next/link'
import {
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { NavLinks } from '@/components/nav-links'
import { PlinthWordmark } from '@/components/plinth-logo'
import { getCurrentAccount } from '@/lib/account'
import { isAdminUserId } from '@/lib/admin'

export async function Navbar() {
  const { userId, profile } = await getCurrentAccount()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="container flex h-16 max-w-[1152px] items-center justify-between gap-3">
        <Link href="/" aria-label="Plinth Alley home" className="shrink-0">
          <PlinthWordmark className="hidden sm:inline-flex" />
          <PlinthWordmark size="sm" className="sm:hidden" />
        </Link>

        <nav className="flex items-center gap-1 sm:gap-3">
          <Show when="signed-in">
            {profile ? (
              <NavLinks username={profile.username} isAdmin={isAdminUserId(userId)} />
            ) : userId ? (
              <Button asChild variant="ghost" size="sm">
                <Link href="/onboarding">Finish setup</Link>
              </Button>
            ) : null}
            {profile ? (
              <Button asChild size="sm" className="hidden md:inline-flex">
                <Link href="/upload/album">Upload your work</Link>
              </Button>
            ) : null}
            <UserButton />
          </Show>
          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button variant="ghost" size="sm" className="text-[15px] text-[#3A352F]">
                Log in
              </Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button size="sm">
                <span className="sm:hidden">Sign up</span>
                <span className="hidden sm:inline">Upload your work</span>
              </Button>
            </SignUpButton>
          </Show>
        </nav>
      </div>
    </header>
  )
}
