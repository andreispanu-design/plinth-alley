import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import cloudinary, { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from '@/lib/cloudinary'
import { ratelimit } from '@/lib/ratelimit'

const cloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
)

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Skipped automatically until the Upstash env vars are set.
  if (ratelimit) {
    const { success } = await ratelimit.limit(userId)
    if (!success) {
      return NextResponse.json({ error: 'Too many uploads, try again shortly' }, { status: 429 })
    }
  }

  if (!cloudinaryConfigured) {
    return NextResponse.json(
      { error: 'Image uploads aren’t configured yet. Add the CLOUDINARY_* env vars to .env.local.' },
      { status: 503 }
    )
  }

  const formData = await req.formData()
  const file = formData.get('file')

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: 'Unsupported file type. Use PNG, JPG, or WEBP.' },
      { status: 400 }
    )
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: 'File too large. Max size is 5MB.' }, { status: 400 })
  }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  try {
    const uploadResult = await new Promise<{ secure_url: string }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: 'plinth-alley/works',
            // Store a capped copy, not the full-resolution original: scraped
            // copies are worth less, and the transformation drops embedded
            // metadata (camera, GPS). Colour profile is kept.
            transformation: [{ width: 2400, height: 2400, crop: 'limit' }],
          },
          (error, result) => {
          if (error || !result) return reject(error)
          resolve(result as { secure_url: string })
        })
        .end(buffer)
    })

    return NextResponse.json({ url: uploadResult.secure_url })
  } catch {
    return NextResponse.json({ error: 'Upload failed. Try again.' }, { status: 502 })
  }
}
