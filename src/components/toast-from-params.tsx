'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useToast } from '@/components/ui/toast'

/** Server actions redirect with `?created=…`; turn that into a toast, then
 *  strip the param so a refresh doesn't fire it again. */
const MESSAGES: Record<string, string> = {
  album: 'Album uploaded',
  poll: 'Poll created',
}

export function ToastFromParams() {
  const params = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const { toast } = useToast()
  const handled = useRef(false)

  useEffect(() => {
    const created = params.get('created')
    if (!created) {
      handled.current = false
      return
    }
    if (handled.current) return
    handled.current = true

    const message = MESSAGES[created]
    if (message) toast({ message, tone: 'success' })
    router.replace(pathname, { scroll: false })
  }, [params, pathname, router, toast])

  return null
}
