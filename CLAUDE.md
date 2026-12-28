# CLAUDE.md

This file gives Claude (and other AI coding assistants) context on this repository so generated code matches the intended architecture and conventions.

## Project Overview

**Carvature** (Car Concept & Voting Platform) — a niche social platform where users upload custom car render designs and the community votes on polls (e.g. "How should the next VW Golf look?"). "Carvature" = car + curvature; the navbar wordmark lights the "Car".

## Tech Stack

- Framework: Next.js (App Router, TypeScript)
- Styling: Tailwind CSS & Shadcn UI
- Auth: Clerk Authentication (`@clerk/nextjs`)
- Database: Supabase (PostgreSQL) via `@supabase/supabase-js`
- Image Storage: Cloudinary (or Uploadthing)
- Rate Limiting: Upstash Redis (`@upstash/ratelimit`)

## Key Project Rules

- Enforce strict TypeScript types across all files.
- Keep components modular and placed in `/components`.
- Use Next.js Server Actions or API routes (`/app/api`) for backend database mutations — never mutate the database directly from client components.
- Enforce Row Level Security (RLS) or server-side checks on all database actions.
- Poll votes MUST be restricted: unique constraint on `(user_id, poll_id)`.
- Image uploads must validate file type (`.png`, `.jpg`, `.webp`) and max file size (5MB), both client- and server-side.

## Data Model (Supabase / PostgreSQL)

Only two content types, both independent (a poll is never inside an album):

- `profiles` — `id` (references Clerk `user_id`), `username`, `avatar_url`, `bio`, `suspended`, `created_at`. `suspended` is admin-only (see `/admin` below) — blocks posting/voting/reacting and hides the account's showcase from the feed and their public showroom.
- `albums` — `id`, `user_id`, `title`, `description`, `visibility`, `layout` (`grid`/`slider`), `views_count`, `created_at`. Owns its images directly — a single drawing is just a one-image album.
- `album_images` — `id`, `album_id`, `image_url`, `position`
- `polls` — `id`, `user_id`, `title` (the question), `description`, `visibility`, `views_count`, `closes_at`, `created_at`
- `poll_options` — `id`, `poll_id`, `option_text`, `image_url`, `position`, `votes_count`
- `poll_votes` — `id`, `poll_id`, `option_id`, `user_id`, `created_at` (unique on `user_id` + `poll_id`)
- `album_reactions` / `poll_reactions` — positive-only (`like`/`love`/`fire`), one table per content type
- `follows` — directed `(follower_id, following_id)` graph

Schema lives at `/supabase/schema.sql` — rewritten clean (not migrated) when the
model simplified from post+album-grouping down to album-owns-images directly.

## Environment Variables

Expected in `.env.local` (see `.env.example`): Clerk publishable/secret keys, Supabase URL + anon/service keys, Cloudinary (or Uploadthing) credentials, Upstash Redis URL/token, `ADMIN_USER_IDS` (comma-separated Clerk user ids — gates `/admin`).

## Admin

`/admin` (`src/app/admin/`) — gated server-side by `isAdminUserId()` in `src/lib/admin.ts`
(checks `ADMIN_USER_IDS`; 404s for everyone else, not just hidden from nav). Lets an admin:
suspend/unsuspend or delete any account, and delete any album/poll regardless of owner or
visibility. Suspend/delete also best-effort calls the Clerk backend API (`clerkClient.users.banUser`/
`unbanUser`/`deleteUser`) so the account is locked out at the auth layer too, not just in-app.
User emails shown in the table come from Clerk (`clerkClient.users.getUserList`), not from
Supabase — `profiles` doesn't store email.

## Commands

```
pnpm install     # install dependencies
pnpm dev         # start the dev server on http://localhost:3000
pnpm build       # production build
pnpm lint        # next lint
```

Package manager is pinned via `packageManager` in `package.json` (pnpm). If `pnpm` isn't installed yet: `corepack enable` (ships with Node 16.9+) or `npm install -g pnpm`.

## Folder Structure

```
src/app/                       # App Router routes
src/app/upload/album,poll/     # separate creation flows — no combined "mode" picker
src/app/[username]/albums/,polls/[id]  # public detail pages (also serve the owner)
src/components/                # Navbar, album/poll feed + garage cards, PollCard, ReactionBar
src/components/ui/             # shadcn-style primitives (button, card, avatar, dropdown-menu, radio-group, progress)
src/lib/                       # utils.ts (cn), supabase/{client,server}.ts, cloudinary.ts, ratelimit.ts
src/types/                     # shared TypeScript types (Album, Poll, PollOption, Author)
supabase/schema.sql            # tables + RLS policies — run this in the Supabase SQL editor
.env.example                   # copy to .env.local and fill in Clerk/Supabase/Cloudinary/Upstash keys
```

## Status

Running app, not yet deployed. Dependencies installed, `.env.local` wired
(Clerk + Supabase + Cloudinary + Upstash, all dev instances), `supabase/schema.sql`
applied. Full loop works: onboarding → upload renders/polls → Garage (private
workspace) → flip to Showroom (public `/[username]` page) + feed → vote → react →
follow. Theme is "Obsidian & baby blue" (dark, instrument-cluster iconography).
Node 22 locally; Vercel needs Node ≥ 20.9.

- shadcn/ui-style primitives under `src/components/ui/` are hand-written, not
  `shadcn` CLI-managed.
- Deploy: see `DEPLOY.md` (Vercel preview on the dev Clerk/Supabase projects).
- Repo/folder is still `asp-design`; `package.json` name is `carvature`.
