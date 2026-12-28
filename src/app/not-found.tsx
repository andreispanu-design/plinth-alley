import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { AlertIcon } from '@/components/icons'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center">
      <span className="text-[44px] text-led">
        <AlertIcon />
      </span>
      <h1 className="text-3xl">Nothing on this plinth</h1>
      <p className="text-sm text-muted-foreground">
        That page, profile or piece doesn’t exist — or it isn’t public.
      </p>
      <Button asChild size="sm">
        <Link href="/">Back to the feed</Link>
      </Button>
    </div>
  )
}
