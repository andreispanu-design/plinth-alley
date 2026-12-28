/**
 * next/image loader. Cloudinary images are delivered as resized display copies
 * (never wider than MAX_DISPLAY_PX, auto format/quality, metadata stripped by the
 * transformation), so the page never hands out the uploaded file itself.
 * Anything else (e.g. Clerk avatars) passes through unchanged.
 */
const MAX_DISPLAY_PX = 2000
const CLOUDINARY_UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/

export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  const m = src.match(CLOUDINARY_UPLOAD)
  if (!m) return src
  const w = Math.min(width, MAX_DISPLAY_PX)
  return `${m[1]}c_limit,w_${w},q_${quality ?? 'auto'},f_auto/${m[2]}`
}
