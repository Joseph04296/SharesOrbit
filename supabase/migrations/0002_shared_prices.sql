-- SharesOrbit shared market prices.
-- Run this in the Supabase SQL editor after 0001_option_b.sql.

create table if not exists public.stocks (
  id text primary key,
  symbol text unique not null,
  name text not null,
  price numeric not null check (price > 0),
  change numeric not null default 0,
  change_percent numeric not null default 0,
  currency text not null default 'MWK',
  updated_at timestamptz not null default now()
);

drop trigger if exists stocks_set_updated_at on public.stocks;
create trigger stocks_set_updated_at
before update on public.stocks
for each row execute function public.set_updated_at();

alter table public.stocks enable row level security;

drop policy if exists "Authenticated users can read stocks" on public.stocks;
create policy "Authenticated users can read stocks"
on public.stocks for select to authenticated
using (true);

grant select on public.stocks to authenticated;

do $$
begin
  alter publication supabase_realtime add table public.stocks;
exception
  when duplicate_object then null;
end $$;

insert into public.stocks (id, symbol, name, price, change, change_percent, currency)
values
  ('stk-001', 'NBM', 'National Bank of Malawi', 7250, 125, 1.75, 'MWK'),
  ('stk-002', 'ILLOVO', 'Illovo Sugar Malawi', 3450, -60, -1.71, 'MWK'),
  ('stk-003', 'SUNBIRD', 'Sunbird Tourism', 1180, 35, 3.06, 'MWK'),
  ('stk-004', 'STANDARD', 'Standard Bank Malawi', 12980, 0, 0, 'MWK'),
  ('stk-005', 'MPICO', 'Malawi Property Investment', 1740, 20, 1.16, 'MWK'),
  ('stk-006', 'PRESS', 'Press Corporation Limited', 2480, 45, 1.85, 'MWK'),
  ('stk-007', 'FDHB', 'First Discount House', 435, 10, 2.35, 'MWK'),
  ('stk-008', 'TNM', 'TNM plc', 82, 1.5, 1.86, 'MWK')
on conflict (id) do update set
  symbol = excluded.symbol,
  name = excluded.name,
  price = excluded.price,
  change = excluded.change,
  change_percent = excluded.change_percent,
  currency = excluded.currency,
  updated_at = now();
