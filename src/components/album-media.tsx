import { WorkCarousel } from '@/components/work-carousel'
import { ImageGrid } from '@/components/image-grid'
import type { AlbumLayout } from '@/types'

/** How an album's own page shows its images — a tiled grid, or one at a time. */
export function AlbumMedia({
  images,
  alt,
  layout,
}: {
  images: string[]
  alt: string
  layout: AlbumLayout
}) {
  if (layout === 'grid' && images.length > 1) {
    return <ImageGrid images={images} alt={alt} />
  }
  return <WorkCarousel images={images} alt={alt} />
}
