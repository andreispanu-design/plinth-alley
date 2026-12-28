import Link from 'next/link'
import {
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { NavLinks } from '@/components/nav-links'
import { getCurrentAccount } from '@/lib/account'
import { isAdminUserId } from '@/lib/admin'

export async function Navbar() {
  const { userId, profile } = await getCurrentAccount()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="container flex h-14 items-center justify-between gap-2">
        <Link
          href="/"
          className="shrink-0 font-display text-base font-bold uppercase tracking-[0.08em] sm:text-lg"
        >
          <span className="text-primary text-glow">Car</span>vature
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <Show when="signed-in">
            {profile ? (
              <NavLinks username={profile.username} isAdmin={isAdminUserId(userId)} />
            ) : userId ? (
              <Button asChild variant="ghost" size="sm">
                <Link href="/onboarding">Finish setup</Link>
              </Button>
            ) : null}
            <UserButton />
          </Show>
          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button variant="ghost" size="sm">Log in</Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button size="sm">Sign up</Button>
            </SignUpButton>
          </Show>
        </nav>
      </div>
    </header>
  )
}
