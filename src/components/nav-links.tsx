'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`relative inline-flex h-8 items-center rounded-full px-2 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors sm:px-3 sm:tracking-[0.12em] ${
        active ? 'text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
      }`}
    >
      {children}
      {active ? (
        <span
          aria-hidden
          className="absolute inset-x-2.5 -bottom-[11px] h-[2px] rounded-full bg-led shadow-led"
        />
      ) : null}
    </Link>
  )
}

export function NavLinks({ username, isAdmin }: { username: string; isAdmin?: boolean }) {
  const pathname = usePathname()
  const portfolioHref = `/${username}`

  return (
    <>
      <NavLink href="/studio" active={pathname === '/studio' || pathname.startsWith('/studio/')}>
        Studio
      </NavLink>
      <NavLink
        href={portfolioHref}
        active={pathname === portfolioHref || pathname.startsWith(`${portfolioHref}/`)}
      >
        Portfolio
      </NavLink>
      {isAdmin ? (
        <NavLink href="/admin" active={pathname === '/admin' || pathname.startsWith('/admin/')}>
          Admin
        </NavLink>
      ) : null}
    </>
  )
}
