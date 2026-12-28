import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import {
  getAlbumById,
  getMoreFromAuthor,
  incrementAlbumViews,
  supabaseConfigured,
} from '@/lib/supabase/queries'
import { AlbumHero } from '@/components/album-hero'
import { AlbumMedia } from '@/components/album-media'
import { EditAlbumImages } from '@/components/edit-album-images'
import { ReactionBar } from '@/components/reaction-bar'
import { BackButton } from '@/components/back-button'
import { ShareButton } from '@/components/share-button'
import { AlbumOwnerControls } from '@/components/album-owner-controls'
import { MoreFromAuthor } from '@/components/more-from-author'

type Props = { params: Promise<{ username: string; albumId: string }> }

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function loadAlbum({ params: paramsPromise }: Props) {
  const params = await paramsPromise
  const { userId } = await auth()
  if (!supabaseConfigured() || !UUID_RE.test(params.albumId)) return null
  const album = await getAlbumById(params.albumId, userId)
  if (!album) return null
  if (album.author.username.toLowerCase() !== params.username.toLowerCase()) return null

  const isOwner = userId === album.ownerId
  if (album.visibility !== 'showcase' && !isOwner) return null

  return { album, isOwner, userId }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const loaded = await loadAlbum({ params })
  if (!loaded) return { title: 'Not found — Plinth Alley' }
  return {
    title: `${loaded.album.title} — @${loaded.album.author.username}`,
    description: loaded.album.description ?? undefined,
  }
}

export default async function AlbumPage({ params }: Props) {
  const loaded = await loadAlbum({ params })
  if (!loaded) notFound()
  const { album, isOwner, userId } = loaded

  if (!isOwner) await incrementAlbumViews(album.id)

  const more = await getMoreFromAuthor(album.ownerId, { kind: 'album', id: album.id })
  const posted = new Date(album.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <BackButton fallback={`/${album.author.username}`} label={`@${album.author.username}`} />

      <AlbumHero
        title={album.title}
        cover={album.images[0]}
        imagesCount={album.images.length}
        author={album.author}
        posted={posted}
        viewsCount={album.viewsCount}
        isPrivate={isOwner && album.visibility !== 'showcase'}
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {album.visibility === 'showcase' ? (
            <ShareButton path={`/${album.author.username}/albums/${album.id}`} title={album.title} />
          ) : null}
          {isOwner ? (
            <AlbumOwnerControls
              albumId={album.id}
              initialVisibility={album.visibility}
              initialLayout={album.layout}
              hasMultipleImages={album.images.length > 1}
              redirectOnDelete="/studio"
            />
          ) : null}
        </div>

        {album.description ? (
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
            {album.description}
          </p>
        ) : null}

        {isOwner ? (
          <div className="pt-2">
            <EditAlbumImages albumId={album.id} initialImages={album.images} />
          </div>
        ) : album.images.length > 1 ? (
          <div className="flex flex-col gap-2 pt-2">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Renders
            </h2>
            <AlbumMedia images={album.images} alt={album.title} layout={album.layout} />
          </div>
        ) : null}

        <div className="border-t border-border pt-4">
          <ReactionBar
            target={{ kind: 'album', id: album.id }}
            summary={album.reactions}
            canReact={Boolean(userId)}
          />
        </div>
      </div>

      <MoreFromAuthor items={more} username={album.author.username} />
    </div>
  )
}
