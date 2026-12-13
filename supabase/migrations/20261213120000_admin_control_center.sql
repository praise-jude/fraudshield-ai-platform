-- Admin control center: a founder flag on platform admins, and one read-only
-- function that returns platform-wide figures to those admins only.
--
-- Who is an admin is deliberately not set here. Grant it once, by hand, in the
-- SQL editor:
--
--   insert into public.fraudshield_platform_admins (user_id, is_founder)
--   select id, true from auth.users where email = '<your email>'
--   on conflict (user_id) do update set is_founder = true;

-- The founder has lifetime access: any billing added later must skip them.
alter table public.fraudshield_platform_admins
  add column if not exists is_founder boolean not null default false;

create or replace function public.fraudshield_admin_overview() returns jsonb
language plpgsql security definer stable set search_path = public as $$
begin
  if not fraudshield_is_platform_admin() then
    raise exception 'not a platform admin' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'isFounder', (select is_founder from fraudshield_platform_admins where user_id = auth.uid()),
    'totals', jsonb_build_object(
      'organizations', (select count(*) from fraudshield_organizations),
      'users', (select count(*) from fraudshield_profiles),
      'transactions', (select count(*) from fraudshield_transactions),
      'openCases', (select count(*) from fraudshield_cases where status <> 'resolved'),
      'reportsToReview', (select count(*) from fraudshield_scam_reports where status in ('pending', 'disputed'))
    ),
    'organizations', coalesce((
      select jsonb_agg(o order by o."createdAt" desc) from (
        select org.id, org.name, org.org_type as type, org.country, org.created_at as "createdAt",
               (select count(*) from fraudshield_profiles p where p.org_id = org.id) as members
        from fraudshield_organizations org
        order by org.created_at desc
        limit 200
      ) o
    ), '[]'::jsonb),
    'users', coalesce((
      select jsonb_agg(u order by u."lastSignInAt" desc nulls last) from (
        select p.id, p.full_name as name, a.email, p.role, org.name as organization,
               a.last_sign_in_at as "lastSignInAt"
        from fraudshield_profiles p
        join auth.users a on a.id = p.id
        join fraudshield_organizations org on org.id = p.org_id
        order by a.last_sign_in_at desc nulls last
        limit 200
      ) u
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.fraudshield_admin_overview() from public, anon;
grant execute on function public.fraudshield_admin_overview() to authenticated;
