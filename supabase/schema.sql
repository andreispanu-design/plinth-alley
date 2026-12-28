-- Carvature — Car Concept & Voting Platform
-- Run this against your Supabase project (SQL editor or `supabase db push`).
--
-- Simplified content model (2026-09): only two kinds of content — an Album
-- (one or more images the artist owns directly) and a Poll (independent of
-- albums). This replaces the earlier car_posts/car_post_images layering.
-- Rebuilt clean rather than migrated in place — drop the old shape first.

create extension if not exists "uuid-ossp";

-- Drop everything this schema owns by name (children before parents) rather
-- than relying on a single cascade from car_posts — safe to re-run no matter
-- what partial or stray state already exists (e.g. a table left over from an
-- earlier attempt with a different column set, which `create table if not
-- exists` would otherwise silently skip and leave mismatched).
drop table if exists poll_reactions cascade;
drop table if exists album_reactions cascade;
drop table if exists post_reactions cascade;
drop table if exists poll_votes cascade;
drop table if exists poll_options cascade;
drop table if exists polls cascade;
drop table if exists album_images cascade;
drop table if exists albums cascade;
drop table if exists car_post_images cascade;
drop table if exists car_posts cascade;

-- ---------------------------------------------------------------------------
-- tables
-- ---------------------------------------------------------------------------

-- Mirrors Clerk users. `id` is the Clerk user_id (text, not uuid).
create table if not exists profiles (
  id text primary key,
  username text unique not null,
  avatar_url text,
  bio text,
  -- Set by an admin (see /admin). Blocks posting/voting/reacting and hides
  -- the account from the home feed + public showroom while true.
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);

-- `create table if not exists` above is a no-op on an already-existing
-- profiles table, so this re-run-safe alter is what actually adds the
-- column the first time this file runs after `suspended` was introduced.
alter table profiles add column if not exists suspended boolean not null default false;

-- The only "artwork" content type. Holds its images directly — a single
-- drawing is just a one-image album. Never contains a poll.
create table if not exists albums (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null references profiles(id) on delete cascade,
  title text not null,
  description text,
  -- 'private' = only the author sees it in their Garage;
  -- 'showcase' = also visible in the author's public showroom + feed.
  visibility text not null default 'private' check (visibility in ('private', 'showcase')),
  -- How the album's own images are displayed on its page — a tiled grid, or
  -- one at a time. Irrelevant (but harmless) for a single-image album.
  layout text not null default 'slider' check (layout in ('grid', 'slider')),
  views_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists album_images (
  id uuid primary key default uuid_generate_v4(),
  album_id uuid not null references albums(id) on delete cascade,
  image_url text not null,
  position smallint not null default 0,
  created_at timestamptz not null default now()
);

-- A poll is fully independent of albums — its own question, options and
-- visibility. Options are themselves renders the community votes between.
create table if not exists polls (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null references profiles(id) on delete cascade,
  title text not null, -- the question
  description text,
  visibility text not null default 'private' check (visibility in ('private', 'showcase')),
  views_count integer not null default 0,
  created_at timestamptz not null default now(),
  -- Polls run for 24h. "Closed" is purely now() >= closes_at — no job required.
  closes_at timestamptz not null default (now() + interval '24 hours')
);

create table if not exists poll_options (
  id uuid primary key default uuid_generate_v4(),
  poll_id uuid not null references polls(id) on delete cascade,
  option_text text not null,
  image_url text,
  position smallint not null default 0,
  votes_count integer not null default 0
);

create table if not exists poll_votes (
  id uuid primary key default uuid_generate_v4(),
  poll_id uuid not null references polls(id) on delete cascade,
  option_id uuid not null references poll_options(id) on delete cascade,
  user_id text not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, poll_id) -- one vote per user per poll
);

-- Directed follow graph. One row per (follower, following) pair.
create table if not exists follows (
  follower_id text not null references profiles(id) on delete cascade,
  following_id text not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

-- Positive-only reactions. No downvote by design. A user can leave several
-- different kinds but not stack the same kind twice. Split per content type
-- rather than a polymorphic FK — simpler to reason about and to index.
create table if not exists album_reactions (
  id uuid primary key default uuid_generate_v4(),
  album_id uuid not null references albums(id) on delete cascade,
  user_id text not null references profiles(id) on delete cascade,
  kind text not null check (kind in ('like', 'love', 'fire')),
  created_at timestamptz not null default now(),
  unique (album_id, user_id, kind)
);

create table if not exists poll_reactions (
  id uuid primary key default uuid_generate_v4(),
  poll_id uuid not null references polls(id) on delete cascade,
  user_id text not null references profiles(id) on delete cascade,
  kind text not null check (kind in ('like', 'love', 'fire')),
  created_at timestamptz not null default now(),
  unique (poll_id, user_id, kind)
);

-- ---------------------------------------------------------------------------
-- indexes
-- ---------------------------------------------------------------------------

create index if not exists albums_user_id_idx on albums (user_id);
create index if not exists albums_visibility_idx on albums (user_id, visibility);
create index if not exists album_images_album_id_idx on album_images (album_id, position);
create index if not exists polls_user_id_idx on polls (user_id);
create index if not exists polls_visibility_idx on polls (user_id, visibility);
create index if not exists poll_options_poll_id_idx on poll_options (poll_id, position);
create index if not exists poll_votes_poll_id_idx on poll_votes (poll_id);
create index if not exists album_reactions_album_id_idx on album_reactions (album_id);
create index if not exists poll_reactions_poll_id_idx on poll_reactions (poll_id);
create index if not exists follows_following_id_idx on follows (following_id);

-- ---------------------------------------------------------------------------
-- keep poll_options.votes_count in sync so the UI can read it without a count
-- ---------------------------------------------------------------------------

create or replace function increment_poll_option_votes()
returns trigger as $$
begin
  update poll_options set votes_count = votes_count + 1 where id = new.option_id;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_poll_vote_insert on poll_votes;
create trigger on_poll_vote_insert
  after insert on poll_votes
  for each row execute function increment_poll_option_votes();

-- ---------------------------------------------------------------------------
-- view counters — best-effort, incremented when a detail page is opened
-- ---------------------------------------------------------------------------

create or replace function increment_album_views(album_id uuid)
returns void as $$
begin
  update albums set views_count = views_count + 1 where id = album_id;
end;
$$ language plpgsql security definer;

create or replace function increment_poll_views(poll_id uuid)
returns void as $$
begin
  update polls set views_count = views_count + 1 where id = poll_id;
end;
$$ language plpgsql security definer;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table profiles enable row level security;
alter table albums enable row level security;
alter table album_images enable row level security;
alter table polls enable row level security;
alter table poll_options enable row level security;
alter table poll_votes enable row level security;
alter table follows enable row level security;
alter table album_reactions enable row level security;
alter table poll_reactions enable row level security;

-- Public read access; writes go through server-side Server Actions using the
-- service role key, which bypasses RLS, after verifying the Clerk session.
drop policy if exists "Public read profiles" on profiles;
create policy "Public read profiles" on profiles for select using (true);

-- Only showcase albums/polls are publicly readable via the anon key. The
-- author's full library (including private ones) is read server-side.
drop policy if exists "Public read showcase albums" on albums;
create policy "Public read showcase albums" on albums for select using (visibility = 'showcase');
drop policy if exists "Public read album_images" on album_images;
create policy "Public read album_images" on album_images for select using (true);

drop policy if exists "Public read showcase polls" on polls;
create policy "Public read showcase polls" on polls for select using (visibility = 'showcase');
drop policy if exists "Public read poll_options" on poll_options;
create policy "Public read poll_options" on poll_options for select using (true);
drop policy if exists "Public read poll_votes" on poll_votes;
create policy "Public read poll_votes" on poll_votes for select using (true);

drop policy if exists "Public read follows" on follows;
create policy "Public read follows" on follows for select using (true);
drop policy if exists "Public read album_reactions" on album_reactions;
create policy "Public read album_reactions" on album_reactions for select using (true);
drop policy if exists "Public read poll_reactions" on poll_reactions;
create policy "Public read poll_reactions" on poll_reactions for select using (true);

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
-- Newer Supabase projects no longer auto-grant table privileges to the API
-- roles, so without these even the secret key gets "permission denied".
-- service_role (the server's secret key) gets full access; anon/authenticated
-- (the publishable key) get read-only, still filtered by the RLS policies above.
-- The view counters are server-only, so the publishable key can't inflate them.

grant usage on schema public to anon, authenticated, service_role;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select on all tables in schema public to anon, authenticated;

revoke execute on function increment_album_views(uuid) from public, anon, authenticated;
revoke execute on function increment_poll_views(uuid) from public, anon, authenticated;
grant execute on function increment_album_views(uuid) to service_role;
grant execute on function increment_poll_views(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- Artwork categories (albums only) — a fixed list, 0–3 per album. Keep this
-- list in sync with CATEGORIES in src/lib/constants.ts.
-- ---------------------------------------------------------------------------

alter table albums add column if not exists categories text[] not null default '{}';

alter table albums drop constraint if exists albums_categories_check;
alter table albums add constraint albums_categories_check check (
  cardinality(categories) <= 3
  and categories <@ array['painting','drawing','digital-art','illustration','anime-manga',
    'animals','portrait','landscape','fantasy','abstract','photography','sculpture',
    '3d','character-design']::text[]
);

create index if not exists albums_categories_idx on albums using gin (categories);

-- ---------------------------------------------------------------------------
-- Artist links + commissions (re-run safe)
-- ---------------------------------------------------------------------------
-- links: up to 5 { "label": text, "url": "https://…" } objects, validated
-- server-side in src/app/studio/profile/actions.ts; the checks below are a backstop.
alter table profiles add column if not exists links jsonb not null default '[]'::jsonb;
alter table profiles add column if not exists commissions_open boolean not null default false;
alter table profiles add column if not exists commissions_url text;

alter table profiles drop constraint if exists profiles_links_check;
alter table profiles add constraint profiles_links_check check (
  case when jsonb_typeof(links) = 'array' then jsonb_array_length(links) <= 5 else false end
);
alter table profiles drop constraint if exists profiles_commissions_url_check;
alter table profiles add constraint profiles_commissions_url_check check (
  commissions_url is null or (commissions_url ~ '^https?://' and length(commissions_url) <= 300)
);
