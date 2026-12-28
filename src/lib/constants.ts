/** An album can hold at most this many renders — creation and later editing both enforce it. */
export const MAX_ALBUM_IMAGES = 10

/** Every uploaded image URL comes from our own Cloudinary account. */
export const CLOUDINARY_URL_RE = /^https:\/\/res\.cloudinary\.com\//
