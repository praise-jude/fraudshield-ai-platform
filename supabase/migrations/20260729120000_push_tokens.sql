-- Mobile push notification tokens. Additive only — no existing table touched.
create table if not exists public.fraudshield_push_tokens (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  org_id uuid not null references public.fraudshield_organizations(id) on delete cascade,
  expo_push_token text not null,
  platform text,
  updated_at timestamptz not null default now(),
  unique (user_id, expo_push_token)
);
create index if not exists fraudshield_push_tokens_org_idx on public.fraudshield_push_tokens (org_id);

alter table public.fraudshield_push_tokens enable row level security;

-- Users manage only their own device tokens. No select grant — tokens are
-- fanned out server-side only, via fraudshield_org_push_tokens() below, same
-- locked-down-table pattern as fraudshield_login_attempts.
create policy "fs_push_tokens_upsert_self" on public.fraudshield_push_tokens
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Returns push tokens for the CALLING user's own org only (mirrors
-- fraudshield_current_org()) — used server-side (e.g. after opening a case)
-- to notify org members, without exposing other users' tokens to clients.
create or replace function public.fraudshield_org_push_tokens()
returns table (expo_push_token text)
language sql security definer stable set search_path = public as $$
  select expo_push_token from fraudshield_push_tokens
  where org_id = fraudshield_current_org();
$$;
grant execute on function public.fraudshield_org_push_tokens to authenticated;
