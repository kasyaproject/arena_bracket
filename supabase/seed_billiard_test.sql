-- 1. Ensure metadata & icon_url columns exist
alter table public.tournaments
  add column if not exists metadata jsonb not null default '{}'::jsonb;

alter table public.matches
  add column if not exists metadata jsonb not null default '{}'::jsonb;

alter table public.games
  add column if not exists icon_url text null;

update public.games
  set default_score_format = 'score'
  where lower(name) = 'billiard';

notify pgrst, 'reload schema';

-- 2. Seed the remaining 7 Billiard discipline x bracket format combinations (8 players each)
do $$
declare
  v_owner_id uuid;
  v_game_id uuid;
  v_tournament_id uuid;
  v_item record;
  v_i integer;
begin
  select owner_id into v_owner_id from public.tournaments order by created_at desc limit 1;
  select id into v_game_id from public.games where lower(name) = 'billiard' limit 1;

  if v_owner_id is null or v_game_id is null then
    raise exception 'Pastikan minimal 1 turnamen dan game Billiard sudah ada.';
  end if;

  for v_item in
    select * from (values
      ('Billiard 9-Ball — Double Elimination', 'billiard-9-ball-double-elim', 'double-elimination', '9-Ball', 5),
      ('Billiard 8-Ball — Single Elimination', 'billiard-8-ball-single-elim', 'single-elimination', '8-Ball', 5),
      ('Billiard 8-Ball — Double Elimination', 'billiard-8-ball-double-elim', 'double-elimination', '8-Ball', 5),
      ('Billiard 10-Ball — Single Elimination', 'billiard-10-ball-single-elim', 'single-elimination', '10-Ball', 7),
      ('Billiard 10-Ball — Double Elimination', 'billiard-10-ball-double-elim', 'double-elimination', '10-Ball', 7),
      ('Billiard Snooker — Single Elimination', 'billiard-snooker-single-elim', 'single-elimination', 'Snooker', 3),
      ('Billiard Snooker — Double Elimination', 'billiard-snooker-double-elim', 'double-elimination', 'Snooker', 3)
    ) as t(name, slug, format, discipline, race_to)
  loop
    insert into public.tournaments (
      owner_id, name, game, game_id, slug, status, format,
      max_participants, score_format, best_of, round_best_of,
      has_third_place_match, metadata
    ) values (
      v_owner_id,
      v_item.name,
      'Billiard',
      v_game_id,
      v_item.slug || '-' || substr(gen_random_uuid()::text, 1, 6),
      'draft',
      v_item.format,
      64,
      'score',
      null,
      '{}'::jsonb,
      false,
      jsonb_build_object('discipline', v_item.discipline, 'defaultRaceTo', v_item.race_to)
    )
    returning id into v_tournament_id;

    for v_i in 1..8 loop
      insert into public.participants (tournament_id, name, seed)
      values (v_tournament_id, 'Pemain ' || v_i, v_i);
    end loop;
  end loop;
end $$;
