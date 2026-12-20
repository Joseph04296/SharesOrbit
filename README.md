# SharesOrbit

SharesOrbit is an Expo / React Native (Expo Router) school-project app for the Malawi Stock Exchange (MSE) investing experience. An investor submits buy/sell instructions from the mobile app, and the project owner acts as the **broker** who reviews and processes them from the separate console in `admin/`.

## Current app (what exists)

- Expo SDK app using Expo Router (`src/app`), TypeScript, React Native, `react-native-svg`, AsyncStorage.
- Theme: dark/light/system with brand mint/cyan accents and Satoshi fonts.
- Auth uses Supabase email/password when configured (`src/services/auth.ts`); without env values it keeps the local fallback login `demo@sharesorbit.mw` / `Demo1234`.
- Market prices read from `public.stocks` in Supabase when configured (`src/services/market.ts`), with mock fallback (`src/services/mockData.ts`) when unavailable.
- Portfolio data remains mock (`src/services/mockData.ts`).
- Orders are shared through Supabase when configured:
  - Types: `src/types/index.ts` (`Order`, `OrderStatus = 'pending' | 'approved' | 'executed' | 'rejected' | 'cancelled'`).
  - Store: `src/services/orders.ts` queries `public.orders`, falls back to AsyncStorage key `investlink.created-orders.v1`, and subscribes to realtime status changes.
  - API facade used by UI: `src/services/api.ts` (`getOrders()`, `placeOrder()`, plus broker helpers).
  - Trade UI: `src/app/trade.tsx` submits an instruction and shows confirmation.
  - Order display: `src/components/portfolio/OrdersPanel.tsx`, `src/components/ui/OrderStatusBadge.tsx`, Portfolio tab Orders panel.
- Supabase client: `src/services/supabase.ts`. Migration and RLS: `supabase/migrations/0001_option_b.sql`.

## Run locally

1. Install dependencies
   ```bash
   npm install
   ```
2. Start the app
   ```bash
   npx expo start -c
   ```
3. Useful checks
   ```bash
   npx tsc --noEmit
   npx expo lint
   ```

## Broker console (`admin/`)

The broker console is a separate Next.js app in `admin/`. It uses the same
SharesOrbit dark teal palette, Satoshi font files, orbital brand mark, and the
same order status contract as the mobile app (`pending`, `approved`,
`executed`, `rejected`, `cancelled`; instruction types are `buy`/`sell`).

Run it with:

```bash
corepack pnpm --dir admin install
corepack pnpm --dir admin dev
```

Checks:

```bash
corepack pnpm --dir admin exec tsc --noEmit
corepack pnpm --dir admin build
```

Copy `admin/.env.example` to `admin/.env.local` to set the broker identity shown
before Supabase is configured. When Supabase env values are present, the console
uses real broker email/password sign-in, reads shared orders, and updates status
and notes through Supabase. Without env values it keeps the browser-local
fallback so the UI can still be reviewed.

## Supabase setup (Option B)

1. Create a Supabase project and run the SQL migrations in order in the SQL
   editor:
   - `supabase/migrations/0001_option_b.sql` — creates `profiles`, `orders`,
     `order_events`, RLS policies, the status-history trigger, and the realtime
     publication entry.
   - `supabase/migrations/0002_shared_prices.sql` — creates the shared
     `public.stocks` price table (RLS read for authenticated users, realtime
     publication, seeded MSE stocks).
2. Copy `.env.example` to `.env.local` in the project root, and copy
   `admin/.env.example` to `admin/.env.local`. Set `EXPO_PUBLIC_SUPABASE_URL` /
   `NEXT_PUBLIC_SUPABASE_URL` and the matching publishable key in both files.
   Legacy `_ANON_KEY` names are also accepted. Only publishable/anon values
   belong in these files; never add a service-role or database password.
3. Create the broker in Supabase Auth. Then promote its profile in the SQL
   editor:

   ```sql
   update public.profiles
   set role = 'broker'
   where email = 'broker@sharesorbit.mw';
   ```

4. Disable email confirmation for the school project, or have each user confirm
   their address before signing in. Restart the Expo server with
   `npx expo start -c` and restart the admin dev server after changing env files.
5. Verify the flow: a client signs in on the phone and submits a buy/sell
   instruction; the broker signs in to `admin/` on another device, approves or
   rejects it, then marks it executed; the client's Orders panel updates.

### Shared prices and notifications

- The mobile app reads stock prices from `public.stocks` when Supabase is
  configured, and falls back to the built-in mock prices when Supabase is not
  configured or the table is unavailable. To change a price, edit the row in
  Supabase (the seed uses `ON CONFLICT (id) DO UPDATE`).
- When a broker changes an order status, the app receives the update through
  Supabase realtime and shows a local on-device notification (title:
  "Instruction updated"). The app requests notification permission when the
  Orders panel is opened. Local notifications work in Expo Go / development
  builds; remote push notifications are not used. Web uses a no-op
  notification service so web export still works.
- Broker accounts cannot sign into the mobile app; they must use the broker
  console in `admin/`.

## Option B requirement brief (for code generation)

Goal: implement a **realistic school-project broker workflow** where a user submits buy/sell instructions from the app and the broker (project owner) processes them from another device. Generate code that can be integrated into this codebase.

### Constraints / integration rules

- Keep the existing Expo Router + TypeScript + theme/component patterns.
- Do **not** break existing routes/screens.
- Prefer editing/adding files under `src/services`, `src/types`, `src/app`, `src/components`; keep UI using `api.getOrders()` / `api.placeOrder()` where practical.
- Use `@supabase/supabase-js` (already installed). Expo-compatible env/config: `EXPO_PUBLIC_SUPABASE_URL` plus `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or the legacy `EXPO_PUBLIC_SUPABASE_ANON_KEY`).
- Do not add native modules that require a custom build unless necessary; Expo Go compatibility is preferred.
- This is a school demo, not production brokerage software. No real MSE/exchange integration.

### Functional requirements

1. **Shared backend (Supabase)**
   - Orders are stored in Supabase so a client device and broker device see the same data.
   - Use Supabase Auth or a simple app-level broker identity compatible with this project (document the choice). The simplest acceptable approach is Supabase email/password auth with a `profiles.role` field (`client` | `broker`).

2. **Order submission (client)**
   - Reuse the existing trade flow (`src/app/trade.tsx`).
   - `placeOrder` must create an order record with: id, user id/name/email (or profile reference), symbol, company name, type (buy/sell), units, price, currency (MWK), estimated total, status, created/updated timestamps, optional broker note.
   - Initial status: `pending`.

3. **Broker processing (broker)**
   - Provide a broker queue screen/route (e.g. `src/app/broker.tsx` or `src/app/(broker)/...`) protected so only the broker can access it.
   - Broker can view all submitted orders (newest first), filter by status.
   - Broker actions: **Approve**, **Reject**, **Mark Executed/Filled**, optionally **Cancel**, and add a broker note.
   - Status changes persist to Supabase and update `updated_at` / status history fields as appropriate.

4. **Client order tracking**
   - Portfolio Orders panel (`src/components/portfolio/OrdersPanel.tsx`) reads real orders for the signed-in user.
   - Status badges/labels update to reflect broker decisions.
   - Keep existing UI style; extend `OrderStatusBadge`/types as needed.

5. **Types/service contract**
   - Update `src/types/index.ts` `OrderStatus`/`Order` to support the workflow. Recommended statuses: `pending`, `approved`, `executed`, `rejected`, `cancelled` (keep backward compatibility for existing mock data where possible).
   - Keep or adapt:
     - `api.getOrders(): Promise<Order[]>`
     - `api.placeOrder(input): Promise<Order>`
   - Add broker/admin methods, e.g. `getAllOrders()`, `updateOrderStatus(id, status, note?)`.
   - Replace AsyncStorage-only order source with Supabase-backed service (or a hybrid that falls back safely).

6. **Data model (Supabase SQL)**
   Provide SQL migration for at least:

   ```sql
   -- profiles
   create table public.profiles (
     id uuid primary key references auth.users(id) on delete cascade,
     full_name text,
     email text,
     phone text,
     role text not null default 'client' check (role in ('client','broker')),
     created_at timestamptz not null default now()
   );

   -- orders
   create table public.orders (
     id uuid primary key default gen_random_uuid(),
     user_id uuid not null references public.profiles(id) on delete cascade,
     client_name text,
     client_email text,
     symbol text not null,
     company_name text not null,
     type text not null check (type in ('buy','sell')),
     units integer not null check (units > 0),
     price numeric not null check (price > 0),
     currency text not null default 'MWK',
     estimated_total numeric not null,
     status text not null default 'pending'
       check (status in ('pending','approved','executed','rejected','cancelled')),
     broker_note text,
     created_at timestamptz not null default now(),
     updated_at timestamptz not null default now()
   );
   ```

   Also include RLS policies:
   - clients can insert/select their own orders;
   - broker can select all orders and update status/note;
   - profiles readable/updatable by owner; broker role assignment controlled safely (document how).

7. **App wiring**
   - Add Supabase client (`src/services/supabase.ts`).
   - Add env example (`.env.example`) and README setup notes.
   - Add a broker entry point (Profile screen button visible only for broker role, or a guarded route).
   - Handle loading/empty/error states with existing UI patterns.

8. **Deliverables from the generated code**
   - SQL migration/policies.
   - New/changed TypeScript files with exact paths.
   - Setup steps (Supabase project, env vars, creating broker user).
   - Brief note of any assumptions.

### Acceptance criteria

- A client can sign in, place a buy/sell instruction, and see it as `pending`.
- The broker (different device/session) can see that order and change it to `approved`/`executed`/`rejected`.
- The client sees the updated status in the Orders panel.
- TypeScript passes (`npx tsc --noEmit`).
- No existing route is broken.
