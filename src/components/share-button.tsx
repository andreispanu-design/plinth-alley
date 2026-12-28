'use client'

import { useState } from 'react'
import { IconButton } from '@/components/ui/icon-button'
import { useToast } from '@/components/ui/toast'
import { ShareIcon } from '@/components/icons'

/**
 * Share a piece of work. Native share sheet where available (phones), otherwise
 * copy the link and confirm with a toast. `path` is app-relative
 * (e.g. `/andrei/abc-123`); the absolute URL is built from the current origin.
 */
export function ShareButton({
  path,
  title,
  size = 'md',
}: {
  path: string
  title: string
  size?: 'sm' | 'md'
}) {
  const { toast } = useToast()
  const [busy, setBusy] = useState(false)

  async function onClick() {
    if (busy) return
    setBusy(true)
    const url = `${window.location.origin}${path}`
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
      } else {
        await navigator.clipboard.writeText(url)
        toast({ message: 'Link copied', tone: 'success' })
      }
    } catch (err) {
      // AbortError = user dismissed the share sheet; not worth a toast
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        try {
          await navigator.clipboard.writeText(url)
          toast({ message: 'Link copied', tone: 'success' })
        } catch {
          toast({ message: 'Could not copy the link', tone: 'error' })
        }
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <IconButton
      tone="neutral"
      size={size}
      onClick={onClick}
      disabled={busy}
      aria-label="Share this artwork"
      title="Share"
    >
      <ShareIcon />
    </IconButton>
  )
}
