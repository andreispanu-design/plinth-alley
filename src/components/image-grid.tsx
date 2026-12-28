import Image from 'next/image'
import { ImageLightbox } from '@/components/image-lightbox'

/** A tiled wall of an album's images — each opens full-screen on click. */
export function ImageGrid({ images, alt }: { images: string[]; alt: string }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {images.map((src, i) => (
        <ImageLightbox
          key={`${i}-${src}`}
          src={src}
          alt={`${alt} — ${i + 1} of ${images.length}`}
          className="group relative block aspect-video w-full cursor-zoom-in overflow-hidden rounded-md border border-border bg-muted"
        >
          <Image src={src} alt="" fill className="object-cover" sizes="320px" />
        </ImageLightbox>
      ))}
    </div>
  )
}
