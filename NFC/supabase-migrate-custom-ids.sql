-- ============================================================
-- Migration: Upgrade existing v1 integer-ID cards table to v2 Custom IDs + NFC/PVC
-- Run this in Supabase SQL Editor if you already ran the old supabase-schema.sql
-- ============================================================

-- 1. Drop old integer-signature functions
drop function if exists public.increment_scan(int);
drop function if exists public.admin_upsert_card(text, int, text, text, text, text, text, jsonb);
drop function if exists public.admin_batch_create_cards(text, int, int);
drop function if exists public.admin_delete_card(text, int);

-- 2. Convert id from int to text and add card_type + owner columns
alter table public.cards alter column id type text using id::text;
alter table public.cards add column if not exists card_type text not null default 'nfc';
alter table public.cards add column if not exists owner_name text not null default '';
alter table public.cards add column if not exists owner_phone text not null default '';
alter table public.cards drop constraint if exists cards_card_type_check;
alter table public.cards add constraint cards_card_type_check check (card_type in ('nfc', 'pvc'));

-- 3. Recreate functions with text IDs + NFC/PVC support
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

drop function if exists public.admin_upsert_card(text, text, text, text, text, text, text, text, jsonb);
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

grant usage on schema public to anon, authenticated;
grant select on public.cards to anon, authenticated;
grant execute on function public.increment_scan(text) to anon, authenticated;
grant execute on function public.admin_list_cards(text) to anon, authenticated;
grant execute on function public.admin_upsert_card(text, text, text, text, text, text, text, text, text, text, jsonb) to anon, authenticated;
grant execute on function public.admin_batch_create_cards(text, text, text, int, int) to anon, authenticated;
grant execute on function public.admin_delete_card(text, text) to anon, authenticated;

-- 4. Reload Supabase API schema cache immediately
notify pgrst, 'reload schema';
