# Deploying Carvature to Vercel

A preview deploy on the current (development) Clerk + Supabase projects. Good
for testing on real devices and sharing a link. See "Going to production"
at the bottom for the custom-domain / Clerk-production upgrade.

## 0. Before you start

Run the latest schema in the Supabase SQL editor if you haven't since the
`follows` table was added:

```
supabase/schema.sql
```

It's idempotent (`create table if not exists`, `create policy` guarded). Without
it, the Follow feature silently no-ops in production.

## 1. Import the repo

1. <https://vercel.com/new> → import `andreispanu-design/asp-design`
2. Framework preset: **Next.js** (auto-detected)
3. Build command / output: leave the defaults (`next build`)
4. Install command: `pnpm install` (auto-detected from `packageManager`)
5. Root directory: `./` (repo root)

Don't deploy yet — add the environment variables first (step 2), or the first
build will succeed but the running app will 500 on every page.

## 2. Environment variables

Add these under **Project → Settings → Environment Variables** (Production +
Preview). Values come from your local `.env.local`.

### Required — app won't run without them

| Variable | Notes |
| --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk → API keys |
| `CLERK_SECRET_KEY` | Clerk → API keys. **Never** expose client-side. |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `SUPABASE_SECRET_KEY` | Supabase → Settings → API Keys → secret key (`sb_secret_…`). Server-only — bypasses RLS. The publishable key isn't used. |

### Required for image uploads

| Variable | Notes |
| --- | --- |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary → Dashboard |
| `CLOUDINARY_API_KEY` | Cloudinary → Dashboard |
| `CLOUDINARY_API_SECRET` | Cloudinary → Dashboard. Server-only. |

Without these, upload returns a 503 with a "not configured" message; the rest of
the app works.

### Recommended — rate limiting on uploads

| Variable | Notes |
| --- | --- |
| `UPSTASH_REDIS_REST_URL` | Upstash → your Redis DB → REST API |
| `UPSTASH_REDIS_REST_TOKEN` | same page |

Without these, upload rate limiting is skipped (no crash).

### Recommended — admin access

| Variable | Notes |
| --- | --- |
| `ADMIN_USER_IDS` | Comma-separated Clerk user ids. Find yours in the Clerk dashboard → Users → click yourself → "User ID". |

Without it, `/admin` 404s for everyone — no one can suspend/delete accounts or content from the app itself.

## 3. Deploy

Hit **Deploy**. First build is ~2–3 min. You'll get `https://<project>.vercel.app`.

## 4. Point Clerk at the Vercel domain

Clerk rejects requests from origins it doesn't know.

- **Development Clerk instance:** open the deployed URL, sign in with the Clerk
  dev credentials. Dev instances accept any origin but show a dev banner and cap
  usage — fine for a preview.
- If auth redirects fail, in the Clerk dashboard add
  `https://<project>.vercel.app` under **Paths / Domains** (or the allowed
  origins list for your instance).

## 5. Smoke test

- [ ] Home feed loads with existing posts
- [ ] Sign in → land on your Showroom
- [ ] Upload a render (needs Cloudinary vars)
- [ ] Cast a vote on a poll
- [ ] React to a post
- [ ] Follow another artist, check it shows in Garage → Following

## Going to production

When you want a real launch (no dev banner, custom domain):

1. Buy a domain (e.g. `carvature.app`).
2. Create a **production** instance in Clerk, set its domain, copy the new
   `pk_live_…` / `sk_live_…` keys into Vercel (replacing the dev keys).
3. Add the domain in Vercel → Project → Domains, set the DNS records it shows.
4. Decide whether to keep the current Supabase project or spin up a dedicated
   prod one (fresh DB = run `supabase/schema.sql` there too).
5. Re-run the smoke test on the real domain.
