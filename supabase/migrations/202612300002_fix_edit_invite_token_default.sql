-- Fix edit_invite_token default & regenerate RPC to use core pg_catalog gen_random_uuid()
-- (avoids search_path mismatch with extensions.gen_random_bytes on Supabase)

alter table public.tournaments
  alter column edit_invite_token set default replace(gen_random_uuid()::text, '-', '');

create or replace function public.regenerate_edit_invite_token(p_tournament_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_new_token text := replace(gen_random_uuid()::text, '-', '');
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

notify pgrst, 'reload schema';
