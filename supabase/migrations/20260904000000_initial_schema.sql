-- دوري روشن — المرحلة الأولى
-- Run this migration in the connected Supabase project's SQL editor.
-- It is intentionally idempotent so it can be safely applied once after review.

create extension if not exists "pgcrypto";

do $$ begin
  create type public.app_role as enum ('user', 'admin');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.match_status as enum ('scheduled', 'live', 'finished', 'postponed', 'cancelled');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.match_event_type as enum ('goal', 'yellow_card', 'red_card', 'substitution', 'var', 'penalty_missed', 'kickoff', 'halftime', 'fulltime');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.update_type as enum ('injury', 'sending_off', 'yellow_card', 'suspension', 'statement', 'transfer', 'breaking', 'lineup', 'result', 'official_decision', 'news', 'match_update');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.data_source as enum ('api', 'manual');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.sync_status as enum ('running', 'success', 'partial', 'failed');
exception when duplicate_object then null;
end $$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  role public.app_role not null default 'user',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  name_ar text not null,
  name_en text,
  city text,
  stadium text,
  logo_path text,
  description text,
  source public.data_source not null default 'api',
  api_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  team_id uuid not null references public.teams(id) on delete restrict,
  name_ar text not null,
  name_en text,
  position text,
  jersey_number integer,
  image_path text,
  source public.data_source not null default 'api',
  api_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  home_team_id uuid not null references public.teams(id) on delete restrict,
  away_team_id uuid not null references public.teams(id) on delete restrict,
  scheduled_at timestamptz not null,
  round text,
  stadium text,
  status public.match_status not null default 'scheduled',
  home_score integer,
  away_score integer,
  source public.data_source not null default 'api',
  api_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.match_events (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  match_id uuid not null references public.matches(id) on delete cascade,
  team_id uuid references public.teams(id) on delete set null,
  player_id uuid references public.players(id) on delete set null,
  type public.match_event_type not null,
  minute integer,
  added_minute integer,
  detail text,
  source public.data_source not null default 'api',
  api_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.standings (
  id uuid primary key default gen_random_uuid(),
  season text not null,
  team_id uuid not null references public.teams(id) on delete cascade,
  position integer not null,
  played integer not null default 0,
  won integer not null default 0,
  drawn integer not null default 0,
  lost integer not null default 0,
  goals_for integer not null default 0,
  goals_against integer not null default 0,
  goal_difference integer not null default 0,
  points integer not null default 0,
  source public.data_source not null default 'api',
  api_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (season, team_id)
);

create table if not exists public.updates (
  id uuid primary key default gen_random_uuid(),
  type public.update_type not null,
  title text not null,
  description text,
  team_id uuid references public.teams(id) on delete set null,
  player_id uuid references public.players(id) on delete set null,
  image_path text,
  published_at timestamptz not null default now(),
  is_published boolean not null default true,
  is_pinned boolean not null default false,
  source public.data_source not null default 'manual',
  api_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.polls (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  options jsonb not null,
  starts_at timestamptz,
  ends_at timestamptz,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.poll_votes (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls(id) on delete cascade,
  option_id text not null,
  voter_id uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.api_sync_logs (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  status public.sync_status not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  records_updated integer not null default 0,
  error_message text,
  metadata jsonb
);

create table if not exists public.manual_overrides (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  field_name text not null,
  api_value jsonb,
  manual_value jsonb,
  is_active boolean not null default true,
  created_by uuid not null references public.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (entity_type, entity_id, field_name)
);

create table if not exists public.player_stats (
  id uuid primary key default gen_random_uuid(),
  season text not null,
  player_id uuid not null references public.players(id) on delete cascade,
  appearances integer not null default 0,
  goals integer not null default 0,
  assists integer not null default 0,
  yellow_cards integer not null default 0,
  red_cards integer not null default 0,
  source public.data_source not null default 'api',
  api_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (season, player_id)
);

create table if not exists public.team_stats (
  id uuid primary key default gen_random_uuid(),
  season text not null,
  team_id uuid not null references public.teams(id) on delete cascade,
  matches_played integer not null default 0,
  wins integer not null default 0,
  draws integer not null default 0,
  losses integer not null default 0,
  goals_for integer not null default 0,
  goals_against integer not null default 0,
  clean_sheets integer not null default 0,
  source public.data_source not null default 'api',
  api_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (season, team_id)
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = 'admin' and is_active = true
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

alter table public.users enable row level security;
alter table public.teams enable row level security;
alter table public.players enable row level security;
alter table public.matches enable row level security;
alter table public.match_events enable row level security;
alter table public.standings enable row level security;
alter table public.updates enable row level security;
alter table public.polls enable row level security;
alter table public.poll_votes enable row level security;
alter table public.api_sync_logs enable row level security;
alter table public.manual_overrides enable row level security;
alter table public.player_stats enable row level security;
alter table public.team_stats enable row level security;

drop policy if exists "public read teams" on public.teams;
create policy "public read teams" on public.teams for select using (true);
drop policy if exists "public read players" on public.players;
create policy "public read players" on public.players for select using (true);
drop policy if exists "public read matches" on public.matches;
create policy "public read matches" on public.matches for select using (true);
drop policy if exists "public read match events" on public.match_events;
create policy "public read match events" on public.match_events for select using (true);
drop policy if exists "public read standings" on public.standings;
create policy "public read standings" on public.standings for select using (true);
drop policy if exists "public read published updates" on public.updates;
create policy "public read published updates" on public.updates for select using (is_published = true);
drop policy if exists "public read published polls" on public.polls;
create policy "public read published polls" on public.polls for select using (is_published = true);
drop policy if exists "public read player stats" on public.player_stats;
create policy "public read player stats" on public.player_stats for select using (true);
drop policy if exists "public read team stats" on public.team_stats;
create policy "public read team stats" on public.team_stats for select using (true);

drop policy if exists "users read own profile" on public.users;
create policy "users read own profile" on public.users for select using (id = auth.uid() or public.is_admin());
drop policy if exists "users update own profile" on public.users;
create policy "users update own profile" on public.users for update using (id = auth.uid()) with check (id = auth.uid());

do $policies$
declare
  table_name text;
begin
  foreach table_name in array array[
    'teams', 'players', 'matches', 'match_events', 'standings', 'updates',
    'polls', 'poll_votes', 'api_sync_logs', 'manual_overrides',
    'player_stats', 'team_stats'
  ] loop
    execute format('drop policy if exists "admins manage %1$s" on public.%1$I', table_name);
    execute format(
      'create policy "admins manage %1$s" on public.%1$I for all using (public.is_admin()) with check (public.is_admin())',
      table_name
    );
  end loop;
end $policies$;

insert into storage.buckets (id, name, public)
values ('league-media', 'league-media', true)
on conflict (id) do nothing;

drop policy if exists "public read league media" on storage.objects;
create policy "public read league media"
on storage.objects for select
using (bucket_id = 'league-media');

drop policy if exists "admins manage league media" on storage.objects;
create policy "admins manage league media"
on storage.objects for all
using (bucket_id = 'league-media' and public.is_admin())
with check (bucket_id = 'league-media' and public.is_admin());

create index if not exists teams_name_ar_idx on public.teams (name_ar);
create index if not exists players_team_id_idx on public.players (team_id);
create index if not exists players_name_ar_idx on public.players (name_ar);
create index if not exists matches_scheduled_at_idx on public.matches (scheduled_at);
create index if not exists matches_status_idx on public.matches (status);
create index if not exists match_events_match_id_idx on public.match_events (match_id);
create index if not exists standings_season_position_idx on public.standings (season, position);
create index if not exists updates_published_at_idx on public.updates (published_at);
create index if not exists updates_published_state_idx on public.updates (is_published, is_pinned, published_at);
create index if not exists polls_published_idx on public.polls (is_published);
create index if not exists poll_votes_poll_id_idx on public.poll_votes (poll_id);
create index if not exists api_sync_logs_started_at_idx on public.api_sync_logs (started_at);
create index if not exists manual_overrides_entity_idx on public.manual_overrides (entity_type, entity_id);