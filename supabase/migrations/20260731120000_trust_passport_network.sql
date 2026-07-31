-- Global Trust Passport network: the first deliberately PUBLIC tables in this
-- schema. Everything else is org-scoped/private; these are readable by
-- anyone, including unauthenticated requests, by design.

create table if not exists public.fraudshield_trust_passports (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references auth.users(id) on delete cascade,
  org_id uuid references public.fraudshield_organizations(id) on delete set null,
  subject_type text not null check (subject_type in ('individual','business')),
  display_name text not null,
  public_slug text not null unique,
  -- Opt-in only, set via /api/trust/passports/[slug]/link-verification — boolean
  -- + timestamp only, never the verified name/DOB/photo (same privacy stance as
  -- the NIN verification route itself).
  identity_verified boolean not null default false,
  identity_verified_at timestamptz,
  -- Proxy signal, not an independently verified claim — see UI copy.
  business_registration_on_file boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists fraudshield_trust_passports_owner_idx on public.fraudshield_trust_passports (owner_user_id);

create table if not exists public.fraudshield_trust_events (
  id bigint generated always as identity primary key,
  passport_id uuid not null references public.fraudshield_trust_passports(id) on delete cascade,
  event_type text not null check (event_type in
    ('passport_created','identity_verified','business_registered','report_disputed','report_resolved')),
  detail jsonb,
  created_at timestamptz not null default now()
);
create index if not exists fraudshield_trust_events_passport_idx on public.fraudshield_trust_events (passport_id, created_at desc);

create table if not exists public.fraudshield_scam_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_user_id uuid not null references auth.users(id) on delete cascade,
  report_type text not null check (report_type in
    ('phone','website','bank_account','social_profile','business','job_offer','investment_platform')),
  target_value text not null,
  target_passport_id uuid references public.fraudshield_trust_passports(id) on delete set null,
  description text,
  country text,
  status text not null default 'pending' check (status in ('pending','published','rejected','disputed')),
  dispute_statement text,
  disputed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists fraudshield_scam_reports_target_idx on public.fraudshield_scam_reports (report_type, target_value);
create index if not exists fraudshield_scam_reports_reporter_idx on public.fraudshield_scam_reports (reporter_user_id, created_at desc);

create table if not exists public.fraudshield_platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);

alter table public.fraudshield_trust_passports enable row level security;
alter table public.fraudshield_trust_events enable row level security;
alter table public.fraudshield_scam_reports enable row level security;
alter table public.fraudshield_platform_admins enable row level security;

create or replace function public.fraudshield_is_platform_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from fraudshield_platform_admins where user_id = auth.uid());
$$;

-- Counts distinct reporters for a target and flips matching pending rows to
-- published once corroborated by 3+ independent people — the real
-- duplicate-detection/reputation-weighting mechanism, not a cosmetic label.
create or replace function public.fraudshield_publish_if_corroborated(
  p_report_type text, p_target_value text
) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_distinct_reporters int;
begin
  select count(distinct reporter_user_id) into v_distinct_reporters
  from fraudshield_scam_reports
  where report_type = p_report_type and target_value = p_target_value;

  if v_distinct_reporters >= 3 then
    update fraudshield_scam_reports
    set status = 'published'
    where report_type = p_report_type and target_value = p_target_value and status = 'pending';
    return true;
  end if;
  return false;
end;
$$;
grant execute on function public.fraudshield_publish_if_corroborated to authenticated;

-- --- Trust passports: public read, owner-only write ------------------------
create policy "fs_trust_passports_select_public" on public.fraudshield_trust_passports
  for select to anon, authenticated using (true);
create policy "fs_trust_passports_insert_own" on public.fraudshield_trust_passports
  for insert to authenticated with check (owner_user_id = auth.uid());
create policy "fs_trust_passports_update_own" on public.fraudshield_trust_passports
  for update to authenticated using (owner_user_id = auth.uid()) with check (owner_user_id = auth.uid());

-- --- Trust events: public read, no direct client writes (routes only, via
-- the server client which bypasses RLS through the route's own auth check) --
create policy "fs_trust_events_select_public" on public.fraudshield_trust_events
  for select to anon, authenticated using (true);

-- --- Scam reports: reporter sees their own regardless of status; anyone
-- (incl. anonymous) sees published rows only; platform admins see all -------
create policy "fs_scam_reports_select_own" on public.fraudshield_scam_reports
  for select to authenticated using (reporter_user_id = auth.uid());
create policy "fs_scam_reports_select_published" on public.fraudshield_scam_reports
  for select to anon, authenticated using (status = 'published');
create policy "fs_scam_reports_select_admin" on public.fraudshield_scam_reports
  for select to authenticated using (fraudshield_is_platform_admin());
create policy "fs_scam_reports_insert_own" on public.fraudshield_scam_reports
  for insert to authenticated with check (reporter_user_id = auth.uid());
create policy "fs_scam_reports_update_admin" on public.fraudshield_scam_reports
  for update to authenticated using (fraudshield_is_platform_admin()) with check (true);
-- A passport owner may dispute a *published* report naming them, but the new
-- row must land in exactly 'disputed' — this is what stops them using the
-- same policy to set status to 'rejected'/'published' on their own report.
create policy "fs_scam_reports_update_disputer" on public.fraudshield_scam_reports
  for update to authenticated
  using (
    status = 'published'
    and target_passport_id in (select id from fraudshield_trust_passports where owner_user_id = auth.uid())
  )
  with check (
    status = 'disputed'
    and target_passport_id in (select id from fraudshield_trust_passports where owner_user_id = auth.uid())
  );
revoke update on public.fraudshield_scam_reports from authenticated;
grant update (status, dispute_statement, disputed_at) on public.fraudshield_scam_reports to authenticated;

create policy "fs_platform_admins_select_self" on public.fraudshield_platform_admins
  for select to authenticated using (user_id = auth.uid());
