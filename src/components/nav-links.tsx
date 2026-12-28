'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`relative inline-flex h-9 items-center rounded-lg px-2 text-[15px] transition-colors sm:px-2.5 ${
        active ? 'font-medium text-foreground' : 'text-[#3A352F] hover:bg-muted hover:text-foreground'
      }`}
    >
      {children}
      {active ? (
        <span aria-hidden className="absolute inset-x-2 -bottom-[13px] h-[2px] rounded-full bg-primary" />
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
