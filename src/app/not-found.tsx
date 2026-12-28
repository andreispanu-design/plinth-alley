import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { HazardIcon } from '@/components/icons'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center">
      <span className="text-[44px] text-led [filter:drop-shadow(0_0_16px_currentColor)]">
        <HazardIcon />
      </span>
      <h1 className="text-3xl">Wrong turn</h1>
      <p className="text-sm text-muted-foreground">
        That page, profile or concept doesn’t exist — or it isn’t public.
      </p>
      <Button asChild size="sm">
        <Link href="/">Back to the feed</Link>
      </Button>
    </div>
  )
}
