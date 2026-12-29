-- Arena Bracket initial schema, RLS policies, and Realtime publication

create extension if not exists pgcrypto;

create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  game text not null,
  slug text not null unique,
  status text not null default 'draft' check (status in ('draft', 'ongoing', 'finished')),
  max_participants integer not null check (max_participants >= 2 and max_participants <= 64),
  score_format text not null default 'score' check (score_format in ('score', 'best-of')),
  best_of integer null check (best_of in (1, 3, 5, 7)),
  round_best_of jsonb not null default '{}'::jsonb,
  has_third_place_match boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  name text not null,
  seed integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  round integer not null,
  position integer not null,
  is_third_place boolean not null default false,
  best_of integer null check (best_of in (1, 3, 5, 7)),
  participant_a_id uuid null references public.participants (id) on delete set null,
  participant_b_id uuid null references public.participants (id) on delete set null,
  score_a integer null,
  score_b integer null,
  winner_id uuid null references public.participants (id) on delete set null,
  next_match_id uuid null references public.matches (id) on delete set null,
  loser_next_match_id uuid null references public.matches (id) on delete set null
);

create table if not exists public.match_games (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches (id) on delete cascade,
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  game_number integer not null,
  score_a integer null,
  score_b integer null,
  winner_id uuid null references public.participants (id) on delete set null,
  unique (match_id, game_number)
);

-- Indexes
create index if not exists idx_tournaments_owner_id on public.tournaments (owner_id);
create index if not exists idx_tournaments_slug on public.tournaments (slug);
create index if not exists idx_participants_tournament_id on public.participants (tournament_id);
create index if not exists idx_matches_tournament_id on public.matches (tournament_id);
create index if not exists idx_match_games_tournament_id on public.match_games (tournament_id);
create index if not exists idx_match_games_match_id on public.match_games (match_id);

-- Row Level Security
alter table public.tournaments enable row level security;
alter table public.participants enable row level security;
alter table public.matches enable row level security;
alter table public.match_games enable row level security;

-- Public read policies (for /b/:slug spectator view)
create policy "Public read tournaments"
  on public.tournaments for select
  using (true);

create policy "Public read participants"
  on public.participants for select
  using (true);

create policy "Public read matches"
  on public.matches for select
  using (true);

create policy "Public read match_games"
  on public.match_games for select
  using (true);

-- Owner write policies for tournaments
create policy "Owner insert tournaments"
  on public.tournaments for insert
  with check (auth.uid() = owner_id);

create policy "Owner update tournaments"
  on public.tournaments for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Owner delete tournaments"
  on public.tournaments for delete
  using (auth.uid() = owner_id);

-- Owner write policies for participants
create policy "Owner manage participants"
  on public.participants for all
  using (
    exists (
      select 1 from public.tournaments t
      where t.id = tournament_id and t.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.tournaments t
      where t.id = tournament_id and t.owner_id = auth.uid()
    )
  );

-- Owner write policies for matches
create policy "Owner manage matches"
  on public.matches for all
  using (
    exists (
      select 1 from public.tournaments t
      where t.id = tournament_id and t.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.tournaments t
      where t.id = tournament_id and t.owner_id = auth.uid()
    )
  );

-- Owner write policies for match_games
create policy "Owner manage match_games"
  on public.match_games for all
  using (
    exists (
      select 1 from public.tournaments t
      where t.id = tournament_id and t.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.tournaments t
      where t.id = tournament_id and t.owner_id = auth.uid()
    )
  );

-- Table privileges for Supabase API roles (enforced together with RLS)
grant usage on schema public to anon, authenticated;

grant select on table
  public.tournaments,
  public.participants,
  public.matches,
  public.match_games
to anon;

grant select, insert, update, delete on table
  public.tournaments,
  public.participants,
  public.matches,
  public.match_games
to authenticated;

-- Enable Realtime on tournament tables
alter publication supabase_realtime add table public.tournaments;
alter publication supabase_realtime add table public.participants;
alter publication supabase_realtime add table public.matches;
alter publication supabase_realtime add table public.match_games;
