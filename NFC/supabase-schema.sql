-- ============================================================
-- MARKBULL NFC & Dynamic QR Platform - Supabase Schema (v2: Custom IDs + NFC/PVC)
-- Run this entire script in your Supabase SQL Editor for a fresh setup.
-- (If you already ran v1, run supabase-migrate-custom-ids.sql instead.)
-- ============================================================

create extension if not exists pgcrypto;

-- 1. Admin config table
create table if not exists public.app_config (
  id int primary key default 1,
  admin_password_hash text not null,
  updated_at timestamptz not null default now()
);

insert into public.app_config (id, admin_password_hash)
values (1, crypt('admin123', gen_salt('bf')))
on conflict (id) do nothing;

-- 2. Cards table (Custom Markbull IDs e.g. MB-NFC-001, MB-PVC-001)
create table if not exists public.cards (
  id text primary key,
  card_type text not null default 'nfc' check (card_type in ('nfc', 'pvc')),
  status text not null default 'unconfigured' check (status in ('unconfigured', 'active')),
  business_name text not null default '',
  owner_name text not null default '',
  owner_phone text not null default '',
  tagline text not null default '',
  theme_color text not null default '#171717',
  logo_url text not null default '',
  links jsonb not null default '[]'::jsonb,
  scan_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Row Level Security
alter table public.app_config enable row level security;
alter table public.cards enable row level security;

drop policy if exists "Public can read cards" on public.cards;
create policy "Public can read cards"
  on public.cards for select
  to anon, authenticated
  using (true);

-- 4. Verify admin password
create or replace function public.verify_admin(p_password text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
begin
  select admin_password_hash into v_hash from public.app_config where id = 1;
  if v_hash is null then
    return false;
  end if;
  return (crypt(p_password, v_hash) = v_hash);
end;
$$;

-- 5. Public: Increment scan counter
create or replace function public.increment_scan(p_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.cards
  set scan_count = scan_count + 1
  where id = p_id and status = 'active';
end;
$$;

-- 6. Admin: List all cards
create or replace function public.admin_list_cards(p_password text)
returns setof public.cards
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.verify_admin(p_password) then
    raise exception 'Invalid admin password';
  end if;
  return query select * from public.cards order by created_at asc, id asc;
end;
$$;

-- 7. Admin: Create or update a card
create or replace function public.admin_upsert_card(
  p_password text,
  p_id text,
  p_card_type text,
  p_status text,
  p_business_name text,
  p_owner_name text,
  p_owner_phone text,
  p_tagline text,
  p_theme_color text,
  p_logo_url text,
  p_links jsonb
)
returns public.cards
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_card public.cards;
  v_type text;
begin
  if not public.verify_admin(p_password) then
    raise exception 'Invalid admin password';
  end if;

  v_type := case when lower(coalesce(p_card_type, '')) = 'pvc' then 'pvc' else 'nfc' end;

  insert into public.cards (
    id, card_type, status, business_name, owner_name, owner_phone, tagline, theme_color, logo_url, links, updated_at
  )
  values (
    trim(p_id),
    v_type,
    coalesce(p_status, 'active'),
    coalesce(p_business_name, ''),
    coalesce(p_owner_name, ''),
    coalesce(p_owner_phone, ''),
    coalesce(p_tagline, ''),
    coalesce(p_theme_color, '#171717'),
    coalesce(p_logo_url, ''),
    coalesce(p_links, '[]'::jsonb),
    now()
  )
  on conflict (id) do update set
    card_type = excluded.card_type,
    status = excluded.status,
    business_name = excluded.business_name,
    owner_name = excluded.owner_name,
    owner_phone = excluded.owner_phone,
    tagline = excluded.tagline,
    theme_color = excluded.theme_color,
    logo_url = excluded.logo_url,
    links = excluded.links,
    updated_at = now()
  returning * into v_card;

  return v_card;
end;
$$;

-- 8. Admin: Batch create unconfigured NFC or PVC cards with custom Markbull IDs
create or replace function public.admin_batch_create_cards(
  p_password text,
  p_card_type text,
  p_prefix text,
  p_start_num int,
  p_count int
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_i int;
  v_id text;
  v_type text;
  v_prefix text;
  v_created text[] := array[]::text[];
begin
  if not public.verify_admin(p_password) then
    raise exception 'Invalid admin password';
  end if;

  if p_count < 1 or p_count > 500 then
    raise exception 'Count must be between 1 and 500';
  end if;

  v_type := case when lower(coalesce(p_card_type, '')) = 'pvc' then 'pvc' else 'nfc' end;
  v_prefix := coalesce(nullif(trim(p_prefix), ''), case when v_type = 'pvc' then 'MARKBULL-PVC-' else 'MARKBULL-NFC-' end);

  for v_i in p_start_num .. (p_start_num + p_count - 1) loop
    v_id := v_prefix || v_i::text;
    insert into public.cards (id, card_type, status)
    values (v_id, v_type, 'unconfigured')
    on conflict (id) do nothing;
    if found then
      v_created := array_append(v_created, v_id);
    end if;
  end loop;

  return to_jsonb(v_created);
end;
$$;

-- 9. Admin: Delete a card
create or replace function public.admin_delete_card(p_password text, p_id text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.verify_admin(p_password) then
    raise exception 'Invalid admin password';
  end if;
  delete from public.cards where id = p_id;
  return found;
end;
$$;

-- 10. Admin: Change admin password
create or replace function public.admin_change_password(
  p_old_password text,
  p_new_password text
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.verify_admin(p_old_password) then
    raise exception 'Current password is incorrect';
  end if;
  if length(trim(p_new_password)) < 4 then
    raise exception 'New password must be at least 4 characters';
  end if;

  update public.app_config
  set admin_password_hash = crypt(p_new_password, gen_salt('bf')),
      updated_at = now()
  where id = 1;

  return true;
end;
$$;

-- 11. Grants
grant usage on schema public to anon, authenticated;
grant select on public.cards to anon, authenticated;
grant execute on function public.verify_admin(text) to anon, authenticated;
grant execute on function public.increment_scan(text) to anon, authenticated;
grant execute on function public.admin_list_cards(text) to anon, authenticated;
grant execute on function public.admin_upsert_card(text, text, text, text, text, text, text, text, text, text, jsonb) to anon, authenticated;
grant execute on function public.admin_batch_create_cards(text, text, text, int, int) to anon, authenticated;
grant execute on function public.admin_delete_card(text, text) to anon, authenticated;
grant execute on function public.admin_change_password(text, text) to anon, authenticated;

-- Reload Supabase API schema cache
notify pgrst, 'reload schema';
