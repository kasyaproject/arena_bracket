-- Allow BO1 and per-round / per-match Best-of configuration

alter table public.tournaments
  drop constraint if exists tournaments_best_of_check;

alter table public.tournaments
  add constraint tournaments_best_of_check check (best_of in (1, 3, 5, 7));

alter table public.tournaments
  add column if not exists round_best_of jsonb not null default '{}'::jsonb;

alter table public.matches
  add column if not exists best_of integer null check (best_of in (1, 3, 5, 7));
