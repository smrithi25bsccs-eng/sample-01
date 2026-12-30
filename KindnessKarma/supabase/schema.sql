-- KindnessKarma Supabase Schema & Row-Level Security (RLS)

create extension if not exists "pgcrypto";

-- 1. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. Kindness Activities (private to each user)
create table if not exists public.kindness_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text not null,
  category text not null,
  activity_date date not null,
  approx_latitude double precision,
  approx_longitude double precision,
  created_at timestamptz not null default now()
);

alter table public.kindness_activities enable row level security;

create policy "Users can view their own kindness activities"
  on public.kindness_activities for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own kindness activities"
  on public.kindness_activities for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own kindness activities"
  on public.kindness_activities for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own kindness activities"
  on public.kindness_activities for delete
  to authenticated
  using (auth.uid() = user_id);

-- 3. Community Posts (shared feed & map)
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text not null,
  category text not null,
  karma_points integer not null default 20,
  approx_latitude double precision,
  approx_longitude double precision,
  created_at timestamptz not null default now()
);

alter table public.community_posts enable row level security;

create policy "Community posts are viewable by authenticated users"
  on public.community_posts for select
  to authenticated
  using (true);

create policy "Users can create their own community posts"
  on public.community_posts for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own community posts"
  on public.community_posts for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own community posts"
  on public.community_posts for delete
  to authenticated
  using (auth.uid() = user_id);

-- 4. Karma Stats & Leaderboard
create table if not exists public.karma_stats (
  user_id uuid primary key references auth.users (id) on delete cascade,
  karma_points integer not null default 0,
  current_streak integer not null default 0,
  last_activity_date date,
  updated_at timestamptz not null default now()
);

alter table public.karma_stats enable row level security;

create policy "Karma stats are viewable by authenticated users for leaderboards"
  on public.karma_stats for select
  to authenticated
  using (true);

create policy "Users can insert their own karma stats"
  on public.karma_stats for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own karma stats"
  on public.karma_stats for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
