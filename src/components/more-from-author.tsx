import Image from 'next/image'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { FlagIcon } from '@/components/icons'
import type { FeedItem } from '@/types'

/** A small "more from this author" strip — mixed albums and polls. */
export function MoreFromAuthor({ items, username }: { items: FeedItem[]; username: string }) {
  if (items.length === 0) return null
  return (
    <div className="mt-2">
      <h2 className="mb-3 text-sm font-medium">More from @{username}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const isAlbum = item.kind === 'album'
          const id = isAlbum ? item.album.id : item.poll.id
          const title = isAlbum ? item.album.title : item.poll.question
          const cover = isAlbum ? item.album.images[0] : item.poll.options[0]?.imageUrl
          const href = `/${username}/${isAlbum ? 'albums' : 'polls'}/${id}`
          const count = isAlbum ? item.album.images.length : 0

          return (
            <Card key={`${item.kind}-${id}`} className="overflow-hidden">
              <Link href={href} className="block">
                <div className="relative aspect-video w-full bg-muted">
                  {cover ? (
                    <Image
                      src={cover}
                      alt={title}
                      fill
                      className="object-cover"
                      sizes="(min-width: 1024px) 288px, (min-width: 640px) 45vw, 90vw"
                    />
                  ) : null}
                  {!isAlbum ? (
                    <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-background/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-primary backdrop-blur">
                      <FlagIcon className="text-[11px]" />
                      Poll
                    </span>
                  ) : count > 1 ? (
                    <span className="absolute right-2 top-2 rounded-full bg-background/80 px-2 py-0.5 font-mono text-[10px] text-muted-foreground backdrop-blur">
                      {count}
                    </span>
                  ) : null}
                </div>
                <CardContent className="pt-3">
                  <p className="truncate text-sm font-medium">{title}</p>
                </CardContent>
              </Link>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
