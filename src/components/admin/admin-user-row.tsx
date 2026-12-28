'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { adminDeleteUser, adminSetSuspended } from '@/app/admin/actions'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/components/ui/toast'
import { HazardIcon } from '@/components/icons'

/** One row in the admin users table — suspend/unsuspend, or delete the account outright. */
export function AdminUserRow({
  userId,
  username,
  email,
  joined,
  initialSuspended,
  isSelf,
}: {
  userId: string
  username: string
  email: string | null
  joined: string
  initialSuspended: boolean
  /** True for the signed-in admin's own row — can't suspend or delete yourself. */
  isSelf?: boolean
}) {
  const [suspended, setSuspended] = useState(initialSuspended)
  const [pendingSuspend, startSuspend] = useTransition()
  const [pendingDelete, startDelete] = useTransition()
  const router = useRouter()
  const { toast, confirm } = useToast()

  function toggleSuspend() {
    const next = !suspended
    setSuspended(next)
    startSuspend(async () => {
      const res = await adminSetSuspended(userId, next)
      if (!res.ok) {
        setSuspended(!next)
        toast({ message: res.error, tone: 'error' })
        return
      }
      toast({ message: next ? `@${username} suspended` : `@${username} unsuspended`, tone: 'success' })
    })
  }

  function onDeleteClick() {
    confirm(
      `Delete @${username}’s account? This can’t be undone.`,
      () => {
        startDelete(async () => {
          const res = await adminDeleteUser(userId)
          if (!res.ok) {
            toast({ message: res.error, tone: 'error' })
            return
          }
          toast({ message: `@${username}’s account deleted`, tone: 'success' })
          router.refresh()
        })
      },
      { label: 'Delete' }
    )
  }

  return (
    <tr className="border-b border-border/60 last:border-0">
      <td className="py-2.5 pl-3 pr-3">
        <Link href={`/${username}`} target="_blank" className="font-medium hover:underline">
          @{username}
        </Link>
      </td>
      <td className="py-2.5 pr-3">
        {email ? (
          <a href={`mailto:${email}`} className="text-primary hover:underline">
            {email}
          </a>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </td>
      <td className="py-2.5 pr-3 text-xs text-muted-foreground">{joined}</td>
      <td className="py-2.5 pr-3">
        <button
          type="button"
          onClick={toggleSuspend}
          disabled={pendingSuspend || isSelf}
          role="switch"
          aria-checked={suspended}
          title={isSelf ? "You can't suspend your own account" : undefined}
          className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
        >
          <Switch checked={suspended} tone="danger" />
          {suspended ? 'Suspended' : 'Active'}
        </button>
      </td>
      <td className="py-2.5 pr-3 text-right">
        {isSelf ? (
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground" title="You can't delete your own account">
            That&rsquo;s you
          </span>
        ) : (
          <button
            type="button"
            onClick={onDeleteClick}
            disabled={pendingDelete}
            aria-label="Delete account"
            className="inline-flex items-center gap-1.5 rounded-full border border-led/50 px-3 py-1.5 text-xs font-medium text-led transition-colors hover:bg-led/10 disabled:opacity-50"
          >
            <HazardIcon />
            Delete
          </button>
        )}
      </td>
    </tr>
  )
}
