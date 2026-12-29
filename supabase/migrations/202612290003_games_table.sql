-- Games / Cabang master table

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text not null default 'Esports',
  default_score_format text not null default 'best-of' check (default_score_format in ('score', 'best-of')),
  created_by uuid null references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.tournaments
  add column if not exists game_id uuid null references public.games (id) on delete set null;

create index if not exists idx_games_name on public.games (name);
create index if not exists idx_tournaments_game_id on public.tournaments (game_id);

alter table public.games enable row level security;

create policy "Public read games"
  on public.games for select
  using (true);

create policy "Authenticated insert games"
  on public.games for insert
  with check (auth.uid() = created_by);

grant select on table public.games to anon;
grant select, insert on table public.games to authenticated;

-- Seed default games & sports branches
insert into public.games (name, category, default_score_format) values
  ('Mobile Legends', 'Esports', 'best-of'),
  ('Valorant', 'Esports', 'best-of'),
  ('PUBG Mobile', 'Esports', 'score'),
  ('Free Fire', 'Esports', 'score'),
  ('Honor of Kings', 'Esports', 'best-of'),
  ('Dota 2', 'Esports', 'best-of'),
  ('Counter-Strike 2', 'Esports', 'best-of'),
  ('eFootball / PES', 'Esports', 'score'),
  ('EA FC / FIFA', 'Esports', 'score'),
  ('Futsal', 'Olahraga', 'score'),
  ('Sepak Bola', 'Olahraga', 'score'),
  ('Basket', 'Olahraga', 'score'),
  ('Bulu Tangkis', 'Olahraga', 'best-of'),
  ('Tenis Meja', 'Olahraga', 'best-of'),
  ('Voli', 'Olahraga', 'best-of'),
  ('Catur', 'Board Game', 'best-of')
on conflict (name) do nothing;

notify pgrst, 'reload schema';
