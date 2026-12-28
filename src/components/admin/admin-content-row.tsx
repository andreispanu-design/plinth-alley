'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { adminDeleteAlbum, adminDeletePoll } from '@/app/admin/actions'
import { useToast } from '@/components/ui/toast'
import { HazardIcon } from '@/components/icons'
import type { AdminContentItem } from '@/types'

/** One row in the admin content table — any album or poll, admin-delete regardless of owner. */
export function AdminContentRow({ item }: { item: AdminContentItem }) {
  const [pending, startTransition] = useTransition()
  const router = useRouter()
  const { toast, confirm } = useToast()

  function onClick() {
    confirm(
      `Delete this ${item.kind}? This can’t be undone.`,
      () => {
        startTransition(async () => {
          const res = item.kind === 'album' ? await adminDeleteAlbum(item.id) : await adminDeletePoll(item.id)
          if (!res.ok) {
            toast({ message: res.error, tone: 'error' })
            return
          }
          toast({ message: `${item.kind === 'album' ? 'Album' : 'Poll'} deleted`, tone: 'success' })
          router.refresh()
        })
      },
      { label: 'Delete' }
    )
  }

  const href = `/${item.ownerUsername}/${item.kind === 'album' ? 'albums' : 'polls'}/${item.id}`

  return (
    <tr className="border-b border-border/60 last:border-0">
      <td className="py-2.5 pl-3 pr-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
        {item.kind}
      </td>
      <td className="max-w-xs truncate py-2.5 pr-3">
        <Link href={href} target="_blank" className="hover:underline">
          {item.title}
        </Link>
      </td>
      <td className="py-2.5 pr-3">
        <Link href={`/${item.ownerUsername}`} target="_blank" className="text-primary hover:underline">
          @{item.ownerUsername}
        </Link>
      </td>
      <td className="py-2.5 pr-3 text-xs capitalize text-muted-foreground">{item.visibility}</td>
      <td className="py-2.5 pr-3 text-xs text-muted-foreground">
        {new Date(item.createdAt).toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })}
      </td>
      <td className="py-2.5 pr-3 text-right">
        <button
          type="button"
          onClick={onClick}
          disabled={pending}
          aria-label={`Delete ${item.kind}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-led/50 px-3 py-1.5 text-xs font-medium text-led transition-colors hover:bg-led/10 disabled:opacity-50"
        >
          <HazardIcon />
          Delete
        </button>
      </td>
    </tr>
  )
}
