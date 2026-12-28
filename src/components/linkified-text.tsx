import { Fragment } from 'react'
import { displayUrl, normalizeUrl } from '@/lib/links'

// http(s)://… or www.… up to whitespace; trailing punctuation is trimmed below.
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"']+/gi
const TRAILING = /[.,;:!?)\]}]+$/

/**
 * Plain text with web addresses turned into links. Only http(s) URLs become
 * anchors, and they're marked user-generated + nofollow so spam earns no ranking.
 */
export function LinkifiedText({ text }: { text: string }) {
  const parts: React.ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(URL_RE)) {
    const start = match.index ?? 0
    const raw = match[0]
    const trail = raw.match(TRAILING)?.[0] ?? ''
    const candidate = trail ? raw.slice(0, -trail.length) : raw
    const href = normalizeUrl(candidate)
    if (!href) continue
    parts.push(text.slice(last, start))
    parts.push(
      <a
        key={start}
        href={href}
        target="_blank"
        rel="nofollow ugc noopener noreferrer"
        className="font-medium text-primary-deep underline-offset-2 hover:underline"
      >
        {displayUrl(href)}
      </a>
    )
    last = start + candidate.length
  }
  parts.push(text.slice(last))
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>{p}</Fragment>
      ))}
    </>
  )
}
