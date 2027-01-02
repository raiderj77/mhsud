begin;

-- Paid profile administration, STAGED. This migration is part of the
-- staged readiness build only: it is not applied to production, and public
-- checkout stays closed until the owner's separate activation decision.
--
-- The separation it encodes:
--   * Claiming a listing stays free (therapist_claims, unchanged).
--   * License verification stays free and objective. It is recorded in
--     therapist_board_verifications, a separate authoritative record of an
--     actual state-board match (credential type and number, current
--     status, source, match time, verifier). The legacy receipt columns on
--     therapist_profiles (license_verified_at, verification_basis) are NOT
--     consulted here: a manual_review receipt with no license number, a
--     submitted-only claim, or an NPI alone never qualifies a profile for
--     billing. An NPI is not licensure.
--   * The paid service is optional profile administration only. Nothing in
--     the public directory reads these tables, so a subscription cannot
--     change rank, badges, filter eligibility, or visibility.

create table public.therapist_board_verifications (
  id uuid primary key default gen_random_uuid(),
  slug text not null references public.therapist_profiles (slug) on delete cascade,
  credential_type text not null,
  credential_number text not null,
  basis text not null default 'state_board_match'
    check (basis in ('state_board_match', 'npi_only')),
  status text not null default 'current'
    check (status in ('current', 'expired', 'revoked', 'suspended', 'superseded')),
  source text not null,
  matched_at timestamptz not null,
  expires_at timestamptz,
  verifier text not null,
  created_at timestamptz not null default now()
);

create index therapist_board_verifications_slug_idx
  on public.therapist_board_verifications (slug, matched_at desc);

create table public.therapist_paid_admin_terms_acceptances (
  slug text not null references public.therapist_profiles (slug) on delete cascade,
  owner_email text not null,
  terms_version text not null,
  accepted_at timestamptz not null default now(),
  primary key (slug, owner_email)
);

create table public.therapist_paid_admin_subscriptions (
  slug text primary key references public.therapist_profiles (slug) on delete cascade,
  owner_email text not null,
  status text not null default 'none'
    check (status in ('none', 'active', 'past_due', 'ended', 'refunded', 'revoked')),
  entitlement_active boolean not null default false,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  license_revoked boolean not null default false,
  -- The subscription row is the idempotency source of truth: the state
  -- transition and the processed event ids persist in the same upsert,
  -- so an event is never recorded as received without being applied,
  -- and never applied without its marker being stored with it.
  processed_event_ids text[] not null default '{}',
  last_event_at timestamptz,
  provider text not null default 'test-stub',
  provider_customer_id text,
  provider_subscription_id text,
  updated_at timestamptz not null default now()
);

-- Audit trail only: one row per delivered billing event id. This table
-- is written after the subscription row has been saved and never gates
-- idempotency; the subscription row's processed_event_ids do that.
create table public.therapist_billing_events (
  event_id text primary key,
  event_type text not null,
  slug text,
  received_at timestamptz not null default now()
);

alter table public.therapist_board_verifications enable row level security;
alter table public.therapist_paid_admin_terms_acceptances enable row level security;
alter table public.therapist_paid_admin_subscriptions enable row level security;
alter table public.therapist_billing_events enable row level security;

revoke all on public.therapist_board_verifications,
  public.therapist_paid_admin_terms_acceptances,
  public.therapist_paid_admin_subscriptions,
  public.therapist_billing_events from public, anon, authenticated;
grant select, insert, update on public.therapist_board_verifications,
  public.therapist_paid_admin_terms_acceptances,
  public.therapist_paid_admin_subscriptions,
  public.therapist_billing_events to service_role;

-- Server-side eligibility gate for a paid-admin checkout. Mirrors
-- evaluateCheckoutEligibility in src/lib/paidAdminCore.mjs and returns the
-- same reason codes. Terms acceptance is checked by the application
-- against PAID_ADMIN_TERMS_VERSION before this function is consulted for
-- the remaining gates; the version string is an application constant, not
-- a database value.
create or replace function public.therapist_paid_admin_eligibility(p_slug text, p_buyer_email text)
returns text
language plpgsql
set search_path = ''
as $$
declare
  profile public.therapist_profiles%rowtype;
  board public.therapist_board_verifications%rowtype;
begin
  if p_buyer_email is null or btrim(p_buyer_email) = '' then
    return 'unauthenticated';
  end if;

  select * into profile from public.therapist_profiles where slug = p_slug;
  if not found then return 'profile_not_found'; end if;

  if lower(profile.owner_email) <> lower(btrim(p_buyer_email)) then
    return 'wrong_account';
  end if;

  select * into board from public.therapist_board_verifications
    where slug = p_slug
    order by matched_at desc
    limit 1;
  if not found then return 'not_board_verified'; end if;
  if board.basis = 'npi_only'
    or btrim(board.credential_type) = ''
    or upper(btrim(board.credential_type)) = 'NPI'
    or btrim(board.credential_number) = ''
    or btrim(board.source) = ''
    or btrim(board.verifier) = ''
  then return 'not_board_verified'; end if;
  if board.status in ('revoked', 'suspended') then return 'license_revoked'; end if;
  if board.status <> 'current' then return 'license_expired'; end if;
  if board.expires_at is not null and board.expires_at <= now() then
    return 'license_expired';
  end if;

  return 'ok';
end;
$$;

revoke all on function public.therapist_paid_admin_eligibility(text, text) from public, anon, authenticated;
grant execute on function public.therapist_paid_admin_eligibility(text, text) to service_role;

commit;
