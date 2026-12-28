/** "closes in 5h" / "closes in 40m" / "closed 2h ago". Safe on server and client. */
export function pollTiming(closesAt: string): string {
  const diffMs = new Date(closesAt).getTime() - Date.now()
  const abs = Math.abs(diffMs)
  const mins = Math.round(abs / 60000)
  const hours = Math.round(abs / 3600000)

  const span = mins < 60 ? `${Math.max(1, mins)}m` : `${hours}h`
  return diffMs > 0 ? `closes in ${span}` : `closed ${span} ago`
}
