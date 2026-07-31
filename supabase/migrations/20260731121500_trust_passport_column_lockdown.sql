-- Fixes a real gap in the previous migration: the plain owner-update RLS
-- policy on fraudshield_trust_passports let an owner set identity_verified
-- directly via a raw client call, bypassing the actual NIN-verification
-- check entirely. Column grants apply per-role (not per-route), so "let my
-- route set this flag" can't be expressed as a plain RLS policy — needs a
-- security definer RPC instead, same pattern as fraudshield_register_organization.

revoke update on public.fraudshield_trust_passports from authenticated;
grant update (display_name) on public.fraudshield_trust_passports to authenticated;

create or replace function public.fraudshield_link_identity_verification(p_passport_id uuid)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_owner uuid;
begin
  select owner_user_id into v_owner from fraudshield_trust_passports where id = p_passport_id;
  if v_owner is null or v_owner != v_uid then
    return false;
  end if;

  update fraudshield_trust_passports
  set identity_verified = true, identity_verified_at = now(), updated_at = now()
  where id = p_passport_id;

  insert into fraudshield_trust_events (passport_id, event_type)
  values (p_passport_id, 'identity_verified');

  return true;
end;
$$;
grant execute on function public.fraudshield_link_identity_verification to authenticated;
