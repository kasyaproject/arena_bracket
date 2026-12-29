-- Add tournament start/end dates and per-match scheduled date & time

alter table public.tournaments
  add column if not exists start_date date null,
  add column if not exists end_date date null;

alter table public.matches
  add column if not exists scheduled_at timestamptz null;

notify pgrst, 'reload schema';
