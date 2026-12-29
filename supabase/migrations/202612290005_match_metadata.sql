-- Add flexible game-specific metadata columns and ensure Billiard exists in games

alter table public.tournaments
  add column if not exists metadata jsonb not null default '{}'::jsonb;

alter table public.matches
  add column if not exists metadata jsonb not null default '{}'::jsonb;

insert into public.games (name, category, default_score_format)
values ('Billiard', 'Olahraga', 'score')
on conflict (name) do nothing;

notify pgrst, 'reload schema';
