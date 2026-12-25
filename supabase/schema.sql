-- ============================================================================
-- Expense Tracker — Supabase schema, RLS policies, helper functions and RPCs.
--
-- Run this whole file once in the Supabase SQL editor (or `supabase db push`)
-- on a fresh project, then set NEXT_PUBLIC_SUPABASE_URL and
-- NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local. The app switches from local
-- SQLite mode to Supabase automatically once both env vars are present.
--
-- Security model:
--   * Every row belongs to a household; RLS hides other households' rows.
--   * Any member manages expenses, income, budgets, categories and bills.
--   * Members may edit/delete only their own expenses/income; admins any.
--   * Only admins rename the household, rotate its invite code, change roles
--     and remove members. Those paths go through SECURITY DEFINER RPCs.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- tables ---

create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  invite_code text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  household_id uuid references public.households(id) on delete set null,
  role text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz not null default now()
);

create index if not exists profiles_household_idx on public.profiles (household_id);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  name text not null,
  icon text not null default '📦',
  color text not null default '#64748b',
  created_at timestamptz not null default now(),
  unique (household_id, name)
);

create unique index if not exists categories_household_name_ci
  on public.categories (household_id, lower(name));

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  amount_paise bigint not null check (amount_paise > 0),
  created_at timestamptz not null default now(),
  unique (household_id, category_id)
);

create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  name text not null,
  category_id uuid not null references public.categories(id) on delete restrict,
  amount_paise bigint not null check (amount_paise > 0),
  due_day integer not null check (due_day between 1 and 31),
  notes text,
  last_paid_period text,
  last_paid_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists bills_household_idx on public.bills (household_id);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete restrict,
  category_id uuid not null references public.categories(id) on delete restrict,
  amount_paise bigint not null check (amount_paise > 0),
  description text not null,
  notes text,
  spent_on date not null,
  bill_id uuid references public.bills(id) on delete set null,
  bill_period text,
  created_at timestamptz not null default now()
);

create index if not exists expenses_household_date_idx
  on public.expenses (household_id, spent_on desc);

create unique index if not exists expenses_bill_period_unique
  on public.expenses (bill_id, bill_period) where bill_id is not null;

create table if not exists public.incomes (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete restrict,
  source text not null,
  amount_paise bigint not null check (amount_paise > 0),
  notes text,
  received_on date not null,
  created_at timestamptz not null default now()
);

create index if not exists incomes_household_date_idx
  on public.incomes (household_id, received_on desc);

-- ------------------------------------------------------------- functions ---

-- SECURITY DEFINER helpers read the caller's profile without triggering the
-- profiles RLS policies (which would otherwise recurse).

create or replace function public.current_household_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select household_id from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and household_id is not null
  )
$$;

-- True when p_user is a member of the caller's household. Used by the insert
-- policies below so an admin can record an expense or income entry on behalf
-- of another member (the "who paid?" picker).
create or replace function public.is_household_member(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = p_user and household_id = public.current_household_id()
  )
$$;

-- Creates a profile row for every new Supabase Auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    lower(coalesce(new.email, '')),
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, 'member'), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Generates an unused 8-character invite code (no 0/O/1/I lookalikes).
create or replace function public.new_invite_code()
returns text
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_code text;
begin
  loop
    select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '' order by g)
      into v_code
      from generate_series(1, 8) as g;
    exit when not exists (select 1 from public.households where invite_code = v_code);
  end loop;
  return v_code;
end;
$$;

-- --------------------------------------------------------------- policies ---

alter table public.households enable row level security;
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.budgets enable row level security;
alter table public.bills enable row level security;
alter table public.expenses enable row level security;
alter table public.incomes enable row level security;

-- households: members can read their household; admins can rename/rotate code
drop policy if exists households_select on public.households;
create policy households_select on public.households
  for select to authenticated
  using (id = (select public.current_household_id()));

drop policy if exists households_update on public.households;
create policy households_update on public.households
  for update to authenticated
  using (id = (select public.current_household_id()) and (select public.is_admin()))
  with check (id = (select public.current_household_id()) and (select public.is_admin()));

-- profiles: read own row and household members; update only own full_name
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (
    id = (select auth.uid())
    or (household_id is not null and household_id = (select public.current_household_id()))
  );

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- categories / budgets / bills: any household member can manage
drop policy if exists categories_all on public.categories;
create policy categories_all on public.categories
  for all to authenticated
  using (household_id = (select public.current_household_id()))
  with check (household_id = (select public.current_household_id()));

drop policy if exists budgets_all on public.budgets;
create policy budgets_all on public.budgets
  for all to authenticated
  using (household_id = (select public.current_household_id()))
  with check (household_id = (select public.current_household_id()));

drop policy if exists bills_all on public.bills;
create policy bills_all on public.bills
  for all to authenticated
  using (household_id = (select public.current_household_id()))
  with check (household_id = (select public.current_household_id()));

-- expenses: household-readable; insert as yourself; edit/delete own or admin
drop policy if exists expenses_select on public.expenses;
create policy expenses_select on public.expenses
  for select to authenticated
  using (household_id = (select public.current_household_id()));

drop policy if exists expenses_insert on public.expenses;
create policy expenses_insert on public.expenses
  for insert to authenticated
  with check (
    household_id = (select public.current_household_id())
    and (
      user_id = (select auth.uid())
      or ((select public.is_admin()) and public.is_household_member(user_id))
    )
  );

drop policy if exists expenses_update on public.expenses;
create policy expenses_update on public.expenses
  for update to authenticated
  using (
    household_id = (select public.current_household_id())
    and (user_id = (select auth.uid()) or (select public.is_admin()))
  )
  with check (
    household_id = (select public.current_household_id())
    and (user_id = (select auth.uid()) or (select public.is_admin()))
  );

drop policy if exists expenses_delete on public.expenses;
create policy expenses_delete on public.expenses
  for delete to authenticated
  using (
    household_id = (select public.current_household_id())
    and (user_id = (select auth.uid()) or (select public.is_admin()))
  );

-- incomes: same ownership rules as expenses
drop policy if exists incomes_select on public.incomes;
create policy incomes_select on public.incomes
  for select to authenticated
  using (household_id = (select public.current_household_id()));

drop policy if exists incomes_insert on public.incomes;
create policy incomes_insert on public.incomes
  for insert to authenticated
  with check (
    household_id = (select public.current_household_id())
    and (
      user_id = (select auth.uid())
      or ((select public.is_admin()) and public.is_household_member(user_id))
    )
  );

drop policy if exists incomes_update on public.incomes;
create policy incomes_update on public.incomes
  for update to authenticated
  using (
    household_id = (select public.current_household_id())
    and (user_id = (select auth.uid()) or (select public.is_admin()))
  )
  with check (
    household_id = (select public.current_household_id())
    and (user_id = (select auth.uid()) or (select public.is_admin()))
  );

drop policy if exists incomes_delete on public.incomes;
create policy incomes_delete on public.incomes
  for delete to authenticated
  using (
    household_id = (select public.current_household_id())
    and (user_id = (select auth.uid()) or (select public.is_admin()))
  );

-- ------------------------------------------------------------------- RPCs ---

-- Create a household for the caller, seed default categories, make caller admin.
create or replace function public.create_household(p_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_name text := btrim(coalesce(p_name, ''));
  v_profile public.profiles;
  v_household_id uuid;
  v_code text;
begin
  if v_uid is null then
    raise exception 'Please sign in to continue.';
  end if;
  select * into v_profile from public.profiles where id = v_uid for update;
  if not found then
    raise exception 'Please sign in to continue.';
  end if;
  if v_profile.household_id is not null then
    raise exception 'You''re already part of a household.';
  end if;
  if v_name = '' then
    raise exception 'Household name is required.';
  end if;
  if char_length(v_name) > 60 then
    raise exception 'Household name must be at most 60 characters.';
  end if;

  v_code := public.new_invite_code();
  insert into public.households (name, invite_code)
  values (v_name, v_code)
  returning id into v_household_id;

  update public.profiles
     set household_id = v_household_id, role = 'admin'
   where id = v_uid;

  insert into public.categories (household_id, name, icon, color) values
    (v_household_id, 'Groceries', '🛒', '#16a34a'),
    (v_household_id, 'Rent', '🏠', '#6366f1'),
    (v_household_id, 'Utilities', '💡', '#f59e0b'),
    (v_household_id, 'Transport', '🚗', '#0ea5e9'),
    (v_household_id, 'Dining Out', '🍽️', '#f97316'),
    (v_household_id, 'Health', '💊', '#ef4444'),
    (v_household_id, 'Education', '🎓', '#8b5cf6'),
    (v_household_id, 'Shopping', '🛍️', '#ec4899'),
    (v_household_id, 'Entertainment', '🎬', '#14b8a6'),
    (v_household_id, 'Household', '🧹', '#64748b'),
    (v_household_id, 'Other', '📦', '#78716c');
end;
$$;

-- Join an existing household with its invite code as a regular member.
create or replace function public.join_household(p_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_profile public.profiles;
  v_household_id uuid;
begin
  if v_uid is null then
    raise exception 'Please sign in to continue.';
  end if;
  select * into v_profile from public.profiles where id = v_uid for update;
  if not found then
    raise exception 'Please sign in to continue.';
  end if;
  if v_profile.household_id is not null then
    raise exception 'You''re already part of a household.';
  end if;
  if v_code = '' then
    raise exception 'Enter an invite code.';
  end if;
  select id into v_household_id from public.households where invite_code = v_code;
  if v_household_id is null then
    raise exception 'That invite code doesn''t match any household. Check it and try again.';
  end if;
  update public.profiles
     set household_id = v_household_id, role = 'member'
   where id = v_uid;
end;
$$;

-- Rotate the invite code of the caller's household (admin only).
create or replace function public.regenerate_invite_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles;
  v_code text;
begin
  select * into v_profile from public.profiles where id = auth.uid();
  if not found or v_profile.household_id is null or v_profile.role <> 'admin' then
    raise exception 'Only a household admin can do that.';
  end if;
  v_code := public.new_invite_code();
  update public.households set invite_code = v_code where id = v_profile.household_id;
  return v_code;
end;
$$;

-- Promote/demote a member, never leaving the household without an admin.
create or replace function public.set_member_role(p_member uuid, p_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin public.profiles;
  v_target public.profiles;
  v_admin_count integer;
begin
  select * into v_admin from public.profiles where id = auth.uid();
  if not found or v_admin.household_id is null or v_admin.role <> 'admin' then
    raise exception 'Only a household admin can do that.';
  end if;
  if p_role not in ('admin', 'member') then
    raise exception 'Invalid role.';
  end if;
  -- Serialize admin changes within a household.
  perform 1 from public.households where id = v_admin.household_id for update;
  select * into v_target
    from public.profiles
   where id = p_member and household_id = v_admin.household_id
   for update;
  if not found then
    raise exception 'That member is no longer part of this household.';
  end if;
  if v_target.role = p_role then
    return;
  end if;
  if v_target.role = 'admin' and p_role = 'member' then
    select count(*) into v_admin_count
      from public.profiles
     where household_id = v_admin.household_id and role = 'admin';
    if v_admin_count <= 1 then
      raise exception 'A household needs at least one admin.';
    end if;
  end if;
  update public.profiles set role = p_role where id = p_member;
end;
$$;

-- Remove a member from the household; their past entries keep their name.
create or replace function public.remove_member(p_member uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin public.profiles;
  v_target public.profiles;
  v_admin_count integer;
begin
  select * into v_admin from public.profiles where id = auth.uid();
  if not found or v_admin.household_id is null or v_admin.role <> 'admin' then
    raise exception 'Only a household admin can do that.';
  end if;
  if p_member = v_admin.id then
    raise exception 'You can''t remove yourself. Ask another admin to do it.';
  end if;
  perform 1 from public.households where id = v_admin.household_id for update;
  select * into v_target
    from public.profiles
   where id = p_member and household_id = v_admin.household_id
   for update;
  if not found then
    raise exception 'That member is no longer part of this household.';
  end if;
  if v_target.role = 'admin' then
    select count(*) into v_admin_count
      from public.profiles
     where household_id = v_admin.household_id and role = 'admin';
    if v_admin_count <= 1 then
      raise exception 'A household needs at least one admin.';
    end if;
  end if;
  update public.profiles
     set household_id = null, role = 'member'
   where id = p_member;
end;
$$;

-- Mark a recurring bill paid for a YYYY-MM period: records the expense and
-- stamps the bill atomically.
create or replace function public.mark_bill_paid(p_bill_id uuid, p_period text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_household uuid := public.current_household_id();
  v_bill public.bills;
  v_month_start date;
  v_last_day integer;
  v_spent_on date;
begin
  if v_uid is null or v_household is null then
    raise exception 'Please sign in to continue.';
  end if;
  if p_period is null or p_period !~ '^\d{4}-(0[1-9]|1[0-2])$' then
    raise exception 'Invalid billing month.';
  end if;
  select * into v_bill
    from public.bills
   where id = p_bill_id and household_id = v_household
   for update;
  if not found then
    raise exception 'That bill no longer exists.';
  end if;
  if v_bill.last_paid_period = p_period then
    raise exception 'This bill is already marked paid for this month.';
  end if;

  v_month_start := to_date(p_period || '-01', 'YYYY-MM-DD');
  v_last_day := extract(day from (date_trunc('month', v_month_start) + interval '1 month - 1 day'))::int;
  v_spent_on := v_month_start + (least(v_bill.due_day, v_last_day) - 1);

  insert into public.expenses
    (household_id, user_id, category_id, amount_paise, description, notes, spent_on, bill_id, bill_period)
  values
    (v_household, v_uid, v_bill.category_id, v_bill.amount_paise, v_bill.name, v_bill.notes, v_spent_on, v_bill.id, p_period);
  update public.bills
     set last_paid_period = p_period, last_paid_by = v_uid
   where id = v_bill.id;
exception
  when unique_violation then
    raise exception 'This bill is already marked paid for this month.';
end;
$$;

-- Undo a bill payment for a period: removes the linked expense and clears
-- the bill. Allowed for the member who marked it paid or an admin.
create or replace function public.undo_bill_paid(p_bill_id uuid, p_period text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_household uuid := public.current_household_id();
  v_bill public.bills;
begin
  if v_uid is null or v_household is null then
    raise exception 'Please sign in to continue.';
  end if;
  if p_period is null or p_period !~ '^\d{4}-(0[1-9]|1[0-2])$' then
    raise exception 'Invalid billing month.';
  end if;
  select * into v_bill
    from public.bills
   where id = p_bill_id and household_id = v_household
   for update;
  if not found then
    raise exception 'That bill no longer exists.';
  end if;
  if v_bill.last_paid_period is distinct from p_period then
    raise exception 'This bill isn''t marked paid for that month.';
  end if;
  if not public.is_admin() and v_bill.last_paid_by is distinct from v_uid then
    raise exception 'Only the member who marked this bill paid or an admin can undo it.';
  end if;

  delete from public.expenses
   where household_id = v_household and bill_id = v_bill.id and bill_period = p_period;
  update public.bills
     set last_paid_period = null, last_paid_by = null
   where id = v_bill.id;
end;
$$;

-- Clear a household's records (admin only): expenses, income, budgets and
-- bills. Logins, household settings and spending categories stay.
create or replace function public.clear_household_data()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin public.profiles;
begin
  select * into v_admin from public.profiles where id = auth.uid();
  if not found or v_admin.household_id is null or v_admin.role <> 'admin' then
    raise exception 'Only a household admin can do that.';
  end if;
  delete from public.expenses where household_id = v_admin.household_id;
  delete from public.incomes where household_id = v_admin.household_id;
  delete from public.budgets where household_id = v_admin.household_id;
  delete from public.bills where household_id = v_admin.household_id;
end;
$$;

-- ----------------------------------------------------------------- grants ---

-- Start from no table access for the public API roles, then grant only what
-- the app needs. RLS still applies on top of these grants.
revoke all on table public.households, public.profiles, public.categories,
  public.budgets, public.bills, public.expenses, public.incomes from anon, authenticated;

-- Households: members read; admins update name/invite code. Rows are created
-- through create_household() and never deleted from the app.
grant select, update on table public.households to authenticated;

-- Profiles: members read; users may only change their own full_name. Role and
-- household changes happen exclusively through the RPCs above.
grant select on table public.profiles to authenticated;
grant update (full_name) on table public.profiles to authenticated;

grant select, insert, update, delete on table
  public.categories, public.budgets, public.bills, public.expenses, public.incomes
  to authenticated;

-- Functions: nobody anonymous may call these; signed-in members may.
revoke all on function public.current_household_id() from public, anon, authenticated;
grant execute on function public.current_household_id() to authenticated;

revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;

revoke all on function public.is_household_member(uuid) from public, anon, authenticated;
grant execute on function public.is_household_member(uuid) to authenticated;

revoke all on function public.handle_new_user() from public, anon, authenticated;

revoke all on function public.new_invite_code() from public, anon, authenticated;

revoke all on function public.create_household(text) from public, anon, authenticated;
grant execute on function public.create_household(text) to authenticated;

revoke all on function public.join_household(text) from public, anon, authenticated;
grant execute on function public.join_household(text) to authenticated;

revoke all on function public.regenerate_invite_code() from public, anon, authenticated;
grant execute on function public.regenerate_invite_code() to authenticated;

revoke all on function public.set_member_role(uuid, text) from public, anon, authenticated;
grant execute on function public.set_member_role(uuid, text) to authenticated;

revoke all on function public.remove_member(uuid) from public, anon, authenticated;
grant execute on function public.remove_member(uuid) to authenticated;

revoke all on function public.mark_bill_paid(uuid, text) from public, anon, authenticated;
grant execute on function public.mark_bill_paid(uuid, text) to authenticated;

revoke all on function public.undo_bill_paid(uuid, text) from public, anon, authenticated;
grant execute on function public.undo_bill_paid(uuid, text) to authenticated;

revoke all on function public.clear_household_data() from public, anon, authenticated;
grant execute on function public.clear_household_data() to authenticated;
