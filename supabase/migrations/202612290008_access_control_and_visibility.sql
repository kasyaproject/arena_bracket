-- Tournament visibility (public/private) + Owner & Editor access control via shareable invite link

alter table public.tournaments
  add column if not exists visibility text not null default 'public'
    check (visibility in ('public', 'private')),
  add column if not exists edit_invite_token text;

update public.tournaments
set edit_invite_token = encode(gen_random_bytes(16), 'hex')
where edit_invite_token is null;

alter table public.tournaments
  alter column edit_invite_token set default encode(gen_random_bytes(16), 'hex'),
  alter column edit_invite_token set not null;

create unique index if not exists idx_tournaments_edit_invite_token
  on public.tournaments (edit_invite_token);

create index if not exists idx_tournaments_game_visibility
  on public.tournaments (game_id, visibility, created_at desc);

-- Collaborator editors table
create table if not exists public.tournament_editors (
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  user_email text null,
  created_at timestamptz not null default now(),
  primary key (tournament_id, user_id)
);

create index if not exists idx_tournament_editors_user_id
  on public.tournament_editors (user_id);

alter table public.tournament_editors enable row level security;

-- Helper: returns true if current authenticated user is owner or editor of the tournament
create or replace function public.can_edit_tournament(p_tournament_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.tournaments t
    where t.id = p_tournament_id
      and t.owner_id = (select auth.uid())
  )
  or exists (
    select 1
    from public.tournament_editors e
    where e.tournament_id = p_tournament_id
      and e.user_id = (select auth.uid())
  );
$$;

-- Trigger: prevent non-owner editors from changing owner-only fields (owner_id, visibility, edit_invite_token)
create or replace function public.guard_tournament_owner_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select auth.uid()) is not null and old.owner_id <> (select auth.uid()) then
    if new.owner_id is distinct from old.owner_id
      or new.visibility is distinct from old.visibility
      or new.edit_invite_token is distinct from old.edit_invite_token
    then
      raise exception 'Hanya pembuat turnamen (owner) yang dapat mengubah visibilitas atau link akses edit.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_tournament_owner_fields on public.tournaments;
create trigger trg_guard_tournament_owner_fields
  before update on public.tournaments
  for each row
  execute function public.guard_tournament_owner_fields();

-- RPC: join a tournament as collaborator editor via invite token
create or replace function public.join_tournament_as_editor(p_token text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_email text := (select auth.jwt() ->> 'email');
  v_tournament_id uuid;
  v_owner_id uuid;
begin
  if v_user_id is null then
    raise exception 'Anda harus login terlebih dahulu untuk menerima akses edit.';
  end if;

  select t.id, t.owner_id
  into v_tournament_id, v_owner_id
  from public.tournaments t
  where t.edit_invite_token = p_token
  limit 1;

  if v_tournament_id is null then
    raise exception 'Link akses edit tidak valid atau sudah direset oleh pembuat turnamen.';
  end if;

  if v_owner_id <> v_user_id then
    insert into public.tournament_editors (tournament_id, user_id, user_email)
    values (v_tournament_id, v_user_id, v_email)
    on conflict (tournament_id, user_id)
    do update set user_email = coalesce(excluded.user_email, public.tournament_editors.user_email);
  end if;

  return v_tournament_id;
end;
$$;

-- RPC: owner-only rotate edit invite token
create or replace function public.regenerate_edit_invite_token(p_tournament_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_new_token text := encode(gen_random_bytes(16), 'hex');
begin
  update public.tournaments
  set edit_invite_token = v_new_token
  where id = p_tournament_id
    and owner_id = v_user_id;

  if not found then
    raise exception 'Hanya pembuat turnamen yang dapat mereset link akses edit.';
  end if;

  return v_new_token;
end;
$$;

-- Update RLS policies on tournaments, participants, matches, match_games to allow Owner + Editors
drop policy if exists "Owner update tournaments" on public.tournaments;
create policy "Owner or editor update tournaments"
  on public.tournaments for update
  using (public.can_edit_tournament(id))
  with check (public.can_edit_tournament(id));

drop policy if exists "Owner manage participants" on public.participants;
create policy "Owner or editor manage participants"
  on public.participants for all
  using (public.can_edit_tournament(tournament_id))
  with check (public.can_edit_tournament(tournament_id));

drop policy if exists "Owner manage matches" on public.matches;
create policy "Owner or editor manage matches"
  on public.matches for all
  using (public.can_edit_tournament(tournament_id))
  with check (public.can_edit_tournament(tournament_id));

drop policy if exists "Owner manage match_games" on public.match_games;
create policy "Owner or editor manage match_games"
  on public.match_games for all
  using (public.can_edit_tournament(tournament_id))
  with check (public.can_edit_tournament(tournament_id));

-- RLS policies on tournament_editors
drop policy if exists "Read own or owned tournament editors" on public.tournament_editors;
create policy "Read own or owned tournament editors"
  on public.tournament_editors for select
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.tournaments t
      where t.id = tournament_id and t.owner_id = (select auth.uid())
    )
  );

drop policy if exists "Owner or self remove tournament editor" on public.tournament_editors;
create policy "Owner or self remove tournament editor"
  on public.tournament_editors for delete
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.tournaments t
      where t.id = tournament_id and t.owner_id = (select auth.uid())
    )
  );

-- Grants
grant select, delete on table public.tournament_editors to authenticated;
grant execute on function public.can_edit_tournament(uuid) to anon, authenticated;
grant execute on function public.join_tournament_as_editor(text) to authenticated;
grant execute on function public.regenerate_edit_invite_token(uuid) to authenticated;

notify pgrst, 'reload schema';
