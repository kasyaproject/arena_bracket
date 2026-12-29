-- Add Double Elimination (Upper / Lower Bracket + Grand Final) support

alter table public.tournaments
  add column if not exists format text not null default 'single-elimination'
  check (format in ('single-elimination', 'double-elimination'));

alter table public.matches
  add column if not exists bracket_section text not null default 'upper'
  check (bracket_section in ('upper', 'lower', 'grand-final', 'third-place'));

alter table public.matches
  add column if not exists next_match_slot text null
  check (next_match_slot in ('A', 'B'));

alter table public.matches
  add column if not exists loser_next_match_slot text null
  check (loser_next_match_slot in ('A', 'B'));

-- Backfill existing third-place matches
update public.matches
  set bracket_section = 'third-place'
  where is_third_place = true;

notify pgrst, 'reload schema';
