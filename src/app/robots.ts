import type { MetadataRoute } from 'next'
import { AI_CRAWLERS } from '@/lib/ai-crawlers'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Artists' work is not training data: AI crawlers get nothing.
      { userAgent: AI_CRAWLERS, disallow: '/' },
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/studio', '/upload', '/onboarding', '/admin', '/api', '/sign-in', '/sign-up'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
