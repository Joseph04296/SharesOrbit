-- SharesOrbit Option B: shared client/broker instruction workflow.
-- Run this in the Supabase SQL editor.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  role text not null default 'client' check (role in ('client', 'broker')),
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  client_name text,
  client_email text,
  symbol text not null,
  company_name text not null,
  type text not null check (type in ('buy', 'sell')),
  units integer not null check (units > 0),
  price numeric not null check (price > 0),
  currency text not null default 'MWK',
  estimated_total numeric not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'executed', 'rejected', 'cancelled')),
  broker_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  previous_status text,
  new_status text not null,
  changed_by text,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists orders_user_id_created_at_idx
  on public.orders (user_id, created_at desc);
create index if not exists order_events_order_id_created_at_idx
  on public.order_events (order_id, created_at);

create or replace function public.is_broker()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'broker'
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create or replace function public.log_order_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  actor text;
begin
  select coalesce(full_name, email, id::text)
  into actor
  from public.profiles
  where id = auth.uid();

  if tg_op = 'INSERT' then
    insert into public.order_events (
      order_id, previous_status, new_status, changed_by, note
    ) values (
      new.id,
      null,
      new.status,
      coalesce(new.client_name, actor, 'Investor'),
      'Instruction submitted via SharesOrbit mobile app.'
    );
    return new;
  end if;

  if old.status is distinct from new.status or old.broker_note is distinct from new.broker_note then
    insert into public.order_events (
      order_id, previous_status, new_status, changed_by, note
    ) values (
      new.id,
      old.status,
      new.status,
      coalesce(actor, 'Broker'),
      coalesce(
        nullif(new.broker_note, ''),
        format('Status updated to %s.', new.status)
      )
    );
  end if;

  return new;
end;
$$;

drop trigger if exists orders_log_events on public.orders;
create trigger orders_log_events
after insert or update of status, broker_note on public.orders
for each row execute function public.log_order_event();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(coalesce(new.email, ''), '@', 1)),
    new.email,
    nullif(new.raw_user_meta_data->>'phone', ''),
    'client'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_events enable row level security;

drop policy if exists "Profiles are readable by owner or broker" on public.profiles;
create policy "Profiles are readable by owner or broker"
on public.profiles for select to authenticated
using (id = auth.uid() or public.is_broker());

drop policy if exists "Owners update their own profile fields" on public.profiles;
create policy "Owners update their own profile fields"
on public.profiles for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "Clients read their own orders" on public.orders;
create policy "Clients read their own orders"
on public.orders for select to authenticated
using (auth.uid() = user_id or public.is_broker());

drop policy if exists "Clients submit their own pending orders" on public.orders;
create policy "Clients submit their own pending orders"
on public.orders for insert to authenticated
with check (
  auth.uid() = user_id
  and status = 'pending'
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'client')
);

drop policy if exists "Brokers update order status and notes" on public.orders;
create policy "Brokers update order status and notes"
on public.orders for update to authenticated
using (public.is_broker())
with check (public.is_broker());

drop policy if exists "Clients read their own order history" on public.order_events;
create policy "Clients read their own order history"
on public.order_events for select to authenticated
using (
  exists (
    select 1
    from public.orders o
    where o.id = order_id and (o.user_id = auth.uid() or public.is_broker())
  )
);

grant select on public.profiles, public.orders, public.order_events to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
grant insert (user_id, client_name, client_email, symbol, company_name, type, units, price, currency, estimated_total, status)
  on public.orders to authenticated;
grant update (status, broker_note) on public.orders to authenticated;
grant execute on function public.is_broker() to authenticated, anon;

do $$
begin
  alter publication supabase_realtime add table public.orders;
exception
  when duplicate_object then null;
end $$;

-- Create the broker user in Supabase Auth, then promote its profile here.
-- replace with the broker's auth.users id:
-- update public.profiles set role = 'broker' where email = 'broker@sharesorbit.mw';
