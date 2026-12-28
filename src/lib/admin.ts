const ADMIN_IDS = new Set(
  (process.env.ADMIN_USER_IDS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
)

/** Whether this Clerk user id is allowed into /admin and its server actions. */
export function isAdminUserId(userId: string | null | undefined): boolean {
  return Boolean(userId && ADMIN_IDS.has(userId))
}
