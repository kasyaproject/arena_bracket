-- Audit & fix all games, tournaments, and Billiard match rack data

-- 1. Ensure all 17 games exist with accurate categories & default score formats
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
  ('Billiard', 'Olahraga', 'score'),
  ('Futsal', 'Olahraga', 'score'),
  ('Sepak Bola', 'Olahraga', 'score'),
  ('Basket', 'Olahraga', 'score'),
  ('Bulu Tangkis', 'Olahraga', 'best-of'),
  ('Tenis Meja', 'Olahraga', 'best-of'),
  ('Voli', 'Olahraga', 'best-of'),
  ('Catur', 'Board Game', 'best-of')
on conflict (name) do update set
  category = excluded.category,
  default_score_format = excluded.default_score_format;

-- 2. Backfill missing game_id on tournaments
update public.tournaments t
set game_id = g.id
from public.games g
where t.game_id is null
  and lower(trim(t.game)) = lower(trim(g.name));

-- 3. Normalize all Billiard tournaments (score_format = 'score', metadata has discipline & defaultRaceTo)
update public.tournaments
set
  score_format = 'score',
  best_of = null,
  round_best_of = '{}'::jsonb,
  metadata = jsonb_build_object(
    'discipline', coalesce(nullif(metadata->>'discipline', ''), '9-Ball'),
    'defaultRaceTo', coalesce((metadata->>'defaultRaceTo')::integer, 5)
  )
where lower(trim(game)) in ('billiard', 'biliar', 'pool', 'snooker');

-- 4. Sync existing Billiard matches metadata.racks with score_a & score_b
do $$
declare
  v_match record;
  v_existing_racks jsonb;
  v_racks jsonb;
  v_rack jsonb;
  v_total integer;
  v_a integer;
  v_b integer;
  v_existing_a integer;
  v_existing_b integer;
  v_i integer;
  v_winner text;
  v_discipline text;
  v_race_to integer;
begin
  for v_match in
    select
      m.id,
      coalesce(m.score_a, 0) as score_a,
      coalesce(m.score_b, 0) as score_b,
      coalesce(m.metadata, '{}'::jsonb) as match_meta,
      coalesce(t.metadata, '{}'::jsonb) as tourney_meta
    from public.matches m
    join public.tournaments t on t.id = m.tournament_id
    where lower(trim(t.game)) in ('billiard', 'biliar', 'pool', 'snooker')
      and (coalesce(m.score_a, 0) > 0 or coalesce(m.score_b, 0) > 0)
  loop
    v_discipline := coalesce(
      nullif(v_match.match_meta->>'discipline', ''),
      nullif(v_match.tourney_meta->>'discipline', ''),
      '9-Ball'
    );
    v_race_to := coalesce(
      (v_match.match_meta->>'raceTo')::integer,
      (v_match.tourney_meta->>'defaultRaceTo')::integer,
      5
    );

    v_existing_racks := case
      when jsonb_typeof(v_match.match_meta->'racks') = 'array' then v_match.match_meta->'racks'
      else '[]'::jsonb
    end;

    v_existing_a := 0;
    v_existing_b := 0;
    for v_rack in select * from jsonb_array_elements(v_existing_racks) loop
      if v_rack->>'winnerSide' = 'A' then v_existing_a := v_existing_a + 1; end if;
      if v_rack->>'winnerSide' = 'B' then v_existing_b := v_existing_b + 1; end if;
    end loop;

    if v_existing_a <> v_match.score_a or v_existing_b <> v_match.score_b then
      v_total := v_match.score_a + v_match.score_b;
      v_a := v_match.score_a;
      v_b := v_match.score_b;
      v_racks := '[]'::jsonb;

      for v_i in 1..v_total loop
        select elem into v_rack
        from jsonb_array_elements(v_existing_racks) elem
        where (elem->>'rackNumber')::integer = v_i
        limit 1;

        if v_a > 0 then
          v_winner := 'A';
          v_a := v_a - 1;
        else
          v_winner := 'B';
          v_b := v_b - 1;
        end if;

        v_racks := v_racks || jsonb_build_array(
          jsonb_build_object(
            'rackNumber', v_i,
            'winnerSide', v_winner,
            'pottedByA', coalesce(v_rack->'pottedByA', '[]'::jsonb),
            'pottedByB', coalesce(v_rack->'pottedByB', '[]'::jsonb)
          )
        );
      end loop;

      update public.matches
      set metadata = v_match.match_meta || jsonb_build_object(
        'discipline', v_discipline,
        'raceTo', v_race_to,
        'racks', v_racks
      )
      where id = v_match.id;
    end if;
  end loop;
end $$;

notify pgrst, 'reload schema';
