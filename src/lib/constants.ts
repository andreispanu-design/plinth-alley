/** An album can hold at most this many images — creation and later editing both enforce it. */
export const MAX_ALBUM_IMAGES = 10

/** Every uploaded image URL comes from our own Cloudinary account. */
export const CLOUDINARY_URL_RE = /^https:\/\/res\.cloudinary\.com\//

/**
 * The fixed set of artwork categories (albums only). Slugs are stored in
 * albums.categories and must match the check constraint in supabase/schema.sql.
 */
export const CATEGORIES = [
  { slug: 'painting', label: 'Painting' },
  { slug: 'drawing', label: 'Drawing' },
  { slug: 'digital-art', label: 'Digital art' },
  { slug: 'illustration', label: 'Illustration' },
  { slug: 'anime-manga', label: 'Anime & manga' },
  { slug: 'animals', label: 'Animals' },
  { slug: 'portrait', label: 'Portrait' },
  { slug: 'landscape', label: 'Landscape' },
  { slug: 'fantasy', label: 'Fantasy' },
  { slug: 'abstract', label: 'Abstract' },
  { slug: 'photography', label: 'Photography' },
  { slug: 'sculpture', label: 'Sculpture' },
  { slug: '3d', label: '3D' },
  { slug: 'character-design', label: 'Character design' },
] as const

export type CategorySlug = (typeof CATEGORIES)[number]['slug']

export const MAX_CATEGORIES = 3

const CATEGORY_SLUGS = new Set<string>(CATEGORIES.map((c) => c.slug))

export function isCategorySlug(v: string): v is CategorySlug {
  return CATEGORY_SLUGS.has(v)
}

export function categoryLabel(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? slug
}
