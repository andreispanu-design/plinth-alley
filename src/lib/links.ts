import type { ProfileLink } from '@/types'

export const MAX_PROFILE_LINKS = 5
export const MAX_LINK_LABEL = 30
const MAX_URL = 300

/**
 * Turn user input into a safe absolute http(s) URL, or null. Adds https:// when
 * no scheme is given, and rejects anything else (javascript:, data:, mailto: …).
 */
export function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed || trimmed.length > MAX_URL) return null
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`
  let url: URL
  try {
    url = new URL(withScheme)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  if (!url.hostname.includes('.') || url.username || url.password) return null
  const out = url.toString()
  return out.length > MAX_URL ? null : out
}

/** "https://www.vgen.co/kiple/" → "vgen.co/kiple" */
export function displayUrl(url: string): string {
  try {
    const u = new URL(url)
    const path = u.pathname.replace(/\/+$/, '')
    return `${u.hostname.replace(/^www\./, '')}${path}`
  } catch {
    return url
  }
}

/** Defensive read of the `profiles.links` jsonb column. */
export function parseProfileLinks(raw: unknown): ProfileLink[] {
  if (!Array.isArray(raw)) return []
  const out: ProfileLink[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const { label, url } = item as Record<string, unknown>
    if (typeof label !== 'string' || typeof url !== 'string') continue
    const safe = normalizeUrl(url)
    if (safe) out.push({ label: label.slice(0, MAX_LINK_LABEL), url: safe })
  }
  return out.slice(0, MAX_PROFILE_LINKS)
}
