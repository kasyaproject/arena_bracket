-- Optional custom icon_url for games (for Android-style game launcher icons)

alter table public.games
  add column if not exists icon_url text null;

notify pgrst, 'reload schema';
