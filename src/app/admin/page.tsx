import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { auth, clerkClient } from '@clerk/nextjs/server'
import { isAdminUserId } from '@/lib/admin'
import {
  getAllContentForAdmin,
  getAllProfilesForAdmin,
  supabaseConfigured,
} from '@/lib/supabase/queries'
import { Card, CardContent } from '@/components/ui/card'
import { AdminUserRow } from '@/components/admin/admin-user-row'
import { AdminContentRow } from '@/components/admin/admin-content-row'

export const metadata: Metadata = { title: 'Admin — Plinth Alley' }

/** Primary (or first) email address for each of these Clerk users, keyed by user id. */
async function getEmails(userIds: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  if (userIds.length === 0) return map
  const { data: users } = await (await clerkClient()).users.getUserList({ userId: userIds, limit: userIds.length })
  for (const user of users) {
    const primary = user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)
    const email = primary?.emailAddress ?? user.emailAddresses[0]?.emailAddress
    if (email) map.set(user.id, email)
  }
  return map
}

export default async function AdminPage() {
  const { userId } = await auth()
  if (!isAdminUserId(userId)) notFound()
  if (!supabaseConfigured()) notFound()

  const [profiles, content] = await Promise.all([getAllProfilesForAdmin(), getAllContentForAdmin()])
  const emails = await getEmails(profiles.map((p) => p.id))

  return (
    <div className="mx-auto flex max-w-screen-xl flex-col gap-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
       <div>
        <h1 className="text-3xl">Admin</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Suspend or delete an account, or remove any piece of content. Suspending blocks posting,
          voting and reacting, and hides their showcase from the feed and their public portfolio.
        </p>
       </div>
        <Link
          href="/admin/insights"
          className="inline-flex h-9 items-center rounded-[10px] bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-deep"
        >
          Insights
        </Link>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          Users · {profiles.length}
        </h2>
        {profiles.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              No accounts yet.
            </CardContent>
          </Card>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-border font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                  <th className="px-3 py-2.5 font-medium">Username</th>
                  <th className="px-3 py-2.5 font-medium">Email</th>
                  <th className="px-3 py-2.5 font-medium">Joined</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="px-3">
                {profiles.map((p) => (
                  <AdminUserRow
                    key={p.id}
                    userId={p.id}
                    username={p.username}
                    email={emails.get(p.id) ?? null}
                    joined={new Date(p.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                    initialSuspended={p.suspended}
                    isSelf={p.id === userId}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          Content · {content.length}
        </h2>
        {content.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              Nothing posted yet.
            </CardContent>
          </Card>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-border font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                  <th className="px-3 py-2.5 font-medium">Type</th>
                  <th className="px-3 py-2.5 font-medium">Title</th>
                  <th className="px-3 py-2.5 font-medium">Owner</th>
                  <th className="px-3 py-2.5 font-medium">Visibility</th>
                  <th className="px-3 py-2.5 font-medium">Created</th>
                  <th className="px-3 py-2.5 font-medium text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="px-3">
                {content.map((item) => (
                  <AdminContentRow key={`${item.kind}-${item.id}`} item={item} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
