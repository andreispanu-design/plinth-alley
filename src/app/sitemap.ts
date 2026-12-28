import { SITE_URL } from '@/lib/site'
import type { MetadataRoute } from 'next'
import { getSitemapData } from '@/lib/supabase/queries'

const BASE_URL = SITE_URL

// New albums/polls/profiles appear continuously; regenerate hourly rather
// than only on the next deploy.
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: BASE_URL, changeFrequency: 'hourly', priority: 1 },
    { url: `${BASE_URL}/terms`, changeFrequency: 'yearly', priority: 0.3 },
  ]

  const { usernames, albums, polls } = await getSitemapData()

  for (const username of usernames) {
    entries.push({ url: `${BASE_URL}/${username}`, changeFrequency: 'daily', priority: 0.6 })
  }
  for (const album of albums) {
    entries.push({
      url: `${BASE_URL}/${album.username}/albums/${album.id}`,
      lastModified: new Date(album.createdAt),
      changeFrequency: 'weekly',
      priority: 0.5,
    })
  }
  for (const poll of polls) {
    entries.push({
      url: `${BASE_URL}/${poll.username}/polls/${poll.id}`,
      lastModified: new Date(poll.createdAt),
      changeFrequency: 'daily',
      priority: 0.5,
    })
  }

  return entries
}
