-- Extend fraudshield_watchlist to also cover phone numbers and IMEIs, so
-- analysts can flag numbers/devices seen in fraud cases at their own org —
-- no external lookups, purely additive to the existing blacklist/whitelist
-- mechanism.
alter table public.fraudshield_watchlist
  drop constraint if exists fraudshield_watchlist_entry_type_check;
alter table public.fraudshield_watchlist
  add constraint fraudshield_watchlist_entry_type_check
  check (entry_type in ('customer','device','ip','phone','imei'));
