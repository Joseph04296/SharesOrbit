import type { RealtimeChannel } from '@supabase/supabase-js'

import { isSupabaseConfigured, requireSupabase, supabase } from './supabase'

export type OrderStatus = 'pending' | 'approved' | 'executed' | 'rejected' | 'cancelled'
export type OrderType = 'buy' | 'sell'

export const ORDER_STATUSES: OrderStatus[] = ['pending', 'approved', 'executed', 'rejected', 'cancelled']

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  executed: 'Executed',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
}

export interface Profile {
  id: string
  full_name: string
  email: string
  phone: string
  role: 'broker' | 'client'
  created_at: string
}

export interface BrokerOrder {
  id: string
  user_id: string
  client_name: string
  client_email: string
  phone: string
  symbol: string
  company_name: string
  type: OrderType
  units: number
  price: number
  currency: 'MWK'
  estimated_total: number
  status: OrderStatus
  broker_note: string
  created_at: string
  updated_at: string
}

export interface StatusEvent {
  id: string
  order_id: string
  previous_status: OrderStatus | null
  new_status: OrderStatus
  changed_by: string
  note: string
  created_at: string
}

export interface ReferenceStock {
  id: string
  symbol: string
  name: string
  price: number
  change: number
  change_percent: number
  currency: string
  updated_at: string
}

/**
 * Broker identity comes from public environment values when configured. The
 * fallbacks keep the console usable before a deployment is wired up.
 */
export const brokerProfile: Profile = {
  id: process.env.NEXT_PUBLIC_BROKER_ID ?? 'broker',
  full_name: process.env.NEXT_PUBLIC_BROKER_NAME ?? 'SharesOrbit Broker',
  email: process.env.NEXT_PUBLIC_BROKER_EMAIL ?? 'broker@sharesorbit.mw',
  phone: process.env.NEXT_PUBLIC_BROKER_PHONE ?? '',
  role: 'broker',
  created_at: process.env.NEXT_PUBLIC_BROKER_CREATED_AT ?? new Date('2026-01-01T00:00:00Z').toISOString(),
}

const seed = [
  ['SO-240819', 'Thoko Phiri', 'thoko.phiri@email.com', '+265 888 204 119', 'NBS', 'NBS Bank plc', 'buy', 120, 1850, 'pending', ''],
  ['SO-240818', 'Peter Mbewe', 'peter.mbewe@email.com', '+265 999 381 006', 'FDHB', 'FDH Bank plc', 'sell', 80, 2400, 'pending', ''],
  ['SO-240817', 'Grace Chirwa', 'grace.chirwa@email.com', '+265 881 422 980', 'AIRTEL', 'Airtel Malawi plc', 'buy', 250, 1250, 'approved', 'Reviewed against available account balance.'],
  ['SO-240816', 'James Kachale', 'james.kachale@email.com', '+265 997 631 290', 'TNM', 'TNM plc', 'buy', 500, 940, 'executed', 'Processed on the market desk, 16 Aug.'],
  ['SO-240815', 'Lydia Zulu', 'lydia.zulu@email.com', '+265 888 704 533', 'NICO', 'Nico Holdings plc', 'sell', 45, 7250, 'approved', 'Client confirmed quantity by phone.'],
  ['SO-240814', 'Chisomo Gondwe', 'chisomo.gondwe@email.com', '+265 991 104 772', 'ILLOVO', 'Illovo Sugar Malawi plc', 'buy', 100, 18200, 'rejected', 'Insufficient available funds for the requested units.'],
  ['SO-240813', 'Tadala Nkhoma', 'tadala.nkhoma@email.com', '+265 999 544 270', 'NBS', 'NBS Bank plc', 'sell', 60, 1850, 'executed', 'Processed on the market desk, 14 Aug.'],
  ['SO-240812', 'Mwayi Chitsonga', 'mwayi.chitsonga@email.com', '+265 881 238 103', 'FDHB', 'FDH Bank plc', 'buy', 75, 2400, 'pending', ''],
  ['SO-240811', 'Felix Nyirenda', 'felix.nyirenda@email.com', '+265 888 010 347', 'AIRTEL', 'Airtel Malawi plc', 'sell', 150, 1250, 'cancelled', 'Cancelled at the client’s request.'],
  ['SO-240810', 'Memory Jere', 'memory.jere@email.com', '+265 997 420 190', 'TNM', 'TNM plc', 'buy', 300, 940, 'executed', 'Processed on the market desk, 12 Aug.'],
  ['SO-240809', 'Blessings Zimba', 'blessings.zimba@email.com', '+265 881 800 461', 'NICO', 'Nico Holdings plc', 'buy', 30, 7250, 'pending', ''],
  ['SO-240808', 'Ethel Kamanga', 'ethel.kamanga@email.com', '+265 999 719 442', 'ILLOVO', 'Illovo Sugar Malawi plc', 'sell', 25, 18200, 'approved', 'Awaiting processing slot.'],
] as const

export const initialOrders: BrokerOrder[] = seed.map(([id, client_name, client_email, phone, symbol, company_name, type, units, price, status, broker_note], index) => ({
  id, user_id: `client-${String(index + 1).padStart(3, '0')}`, client_name, client_email, phone, symbol, company_name,
  type, units, price, currency: 'MWK', estimated_total: units * price, status, broker_note,
  created_at: new Date(Date.UTC(2026, 7, 19 - index, 8 + (index % 7), 20)).toISOString(),
  updated_at: new Date(Date.UTC(2026, 7, 19 - index, 8 + (index % 7), 20)).toISOString(),
}))

export const initialHistory: StatusEvent[] = [
  ...initialOrders.map<StatusEvent>((order) => ({
    id: `event-${order.id}`,
    order_id: order.id,
    previous_status: null,
    new_status: 'pending',
    changed_by: order.client_name,
    note: 'Instruction submitted via SharesOrbit mobile app.',
    created_at: order.created_at,
  })),
  ...initialOrders.filter((order) => order.status !== 'pending').map<StatusEvent>((order, index) => ({
    id: `event-update-${order.id}`,
    order_id: order.id,
    previous_status: 'pending',
    new_status: order.status,
    changed_by: brokerProfile.full_name,
    note: order.broker_note || `Status updated to ${STATUS_LABELS[order.status].toLowerCase()}.`,
    created_at: new Date(Date.parse(order.created_at) + 3_600_000 * (index + 2)).toISOString(),
  })),
]

export const formatMWK = (value: number) => `MWK ${new Intl.NumberFormat('en-MW', { maximumFractionDigits: 0 }).format(value)}`
export const formatDate = (value: string) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value))
export const formatOrderRef = (id: string) => `SO-${id.replace(/[^a-zA-Z0-9]/g, '').slice(-8).toUpperCase()}`

const ORDER_COLUMNS = 'id, user_id, client_name, client_email, symbol, company_name, type, units, price, currency, estimated_total, status, broker_note, created_at, updated_at'
const STOCK_COLUMNS = 'id, symbol, name, price, change, change_percent, currency, updated_at'

interface OrderRow {
  id: string
  user_id: string
  client_name: string | null
  client_email: string | null
  symbol: string
  company_name: string | null
  type: OrderType
  units: number
  price: number
  currency: string
  estimated_total: number
  status: OrderStatus
  broker_note: string | null
  created_at: string
  updated_at: string
}

interface ProfileRow {
  id: string
  full_name: string | null
  email: string | null
  phone: string | null
  role: 'broker' | 'client'
  created_at: string
}

interface StockRow {
  id: string
  symbol: string
  name: string | null
  price: number | string
  change: number | string
  change_percent: number | string
  currency: string | null
  updated_at: string
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return ORDER_STATUSES.includes(value as OrderStatus)
}

function mapOrder(row: OrderRow, phoneById: Map<string, string>): BrokerOrder {
  return {
    id: row.id,
    user_id: row.user_id,
    client_name: row.client_name || row.client_email || 'Investor',
    client_email: row.client_email || '',
    phone: phoneById.get(row.user_id) || '',
    symbol: row.symbol,
    company_name: row.company_name || row.symbol,
    type: row.type,
    units: Number(row.units),
    price: Number(row.price),
    currency: 'MWK',
    estimated_total: Number(row.estimated_total),
    status: row.status,
    broker_note: row.broker_note || '',
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    full_name: row.full_name || row.email || 'Investor',
    email: row.email || '',
    phone: row.phone || '',
    role: row.role,
    created_at: row.created_at,
  }
}

function mapStock(row: StockRow): ReferenceStock {
  return {
    id: row.id,
    symbol: row.symbol,
    name: row.name || '',
    price: Number(row.price),
    change: Number(row.change),
    change_percent: Number(row.change_percent),
    currency: row.currency || '',
    updated_at: row.updated_at,
  }
}

function friendlyAuthError(message: string) {
  if (/invalid login credentials/i.test(message)) return 'Incorrect email or password.'
  if (/email not confirmed/i.test(message)) return 'Confirm your email before signing in.'
  return message
}

async function listRemoteProfiles(): Promise<Profile[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('profiles')
    .select('id, full_name, email, phone, role, created_at')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return ((data ?? []) as ProfileRow[]).map(mapProfile)
}

export const brokerDataService = {
  async listOrders(): Promise<BrokerOrder[]> {
    if (!isSupabaseConfigured) return initialOrders
    const client = requireSupabase()
    const [ordersResult, profiles] = await Promise.all([
      client.from('orders').select(ORDER_COLUMNS).order('created_at', { ascending: false }),
      listRemoteProfiles(),
    ])
    if (ordersResult.error) throw new Error(ordersResult.error.message)
    const phoneById = new Map(profiles.map((profile) => [profile.id, profile.phone]))
    return ((ordersResult.data ?? []) as OrderRow[]).map((row) => mapOrder(row, phoneById))
  },

  async listProfiles(): Promise<Profile[]> {
    if (!isSupabaseConfigured) {
      const clients = new Map(initialOrders.map((order) => [order.user_id, order]))
      return [...clients.values()].map((order) => ({
        id: order.user_id,
        full_name: order.client_name,
        email: order.client_email,
        phone: order.phone,
        role: 'client' as const,
        created_at: order.created_at,
      }))
    }
    return listRemoteProfiles()
  },

  async listOrderHistory(): Promise<StatusEvent[]> {
    if (!isSupabaseConfigured) return initialHistory
    const client = requireSupabase()
    const { data, error } = await client
      .from('order_events')
      .select('id, order_id, previous_status, new_status, changed_by, note, created_at')
      .order('created_at', { ascending: false })
    if (error) throw new Error(error.message)

    return (data ?? []).flatMap((event) => {
      const row = event as {
        id: string
        order_id: string
        previous_status: string | null
        new_status: string
        changed_by: string | null
        note: string | null
        created_at: string
      }
      if (!isOrderStatus(row.new_status)) return []
      if (row.previous_status !== null && !isOrderStatus(row.previous_status)) return []
      return [{
        id: row.id,
        order_id: row.order_id,
        previous_status: row.previous_status as OrderStatus | null,
        new_status: row.new_status,
        changed_by: row.changed_by || 'Broker',
        note: row.note || '',
        created_at: row.created_at,
      }]
    })
  },

  async listStocks(): Promise<ReferenceStock[]> {
    if (!isSupabaseConfigured) return []
    const client = requireSupabase()
    const { data, error } = await client
      .from('stocks')
      .select(STOCK_COLUMNS)
      .order('symbol', { ascending: true })
    if (error) throw new Error(error.message)
    return ((data ?? []) as StockRow[]).map(mapStock)
  },

  async getCurrentBroker(): Promise<Profile | null> {
    if (!supabase) return null
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()
    if (error || !user) return null

    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, email, phone, role, created_at')
      .eq('id', user.id)
      .maybeSingle()
    const profile = data ? mapProfile(data as ProfileRow) : null
    return profile?.role === 'broker' ? profile : null
  },

  async signInBroker(email: string, password: string): Promise<Profile> {
    const client = requireSupabase()
    const { data, error } = await client.auth.signInWithPassword({ email, password })
    if (error || !data.user) throw new Error(friendlyAuthError(error?.message ?? 'Unable to sign in.'))

    const { data: profileData } = await client
      .from('profiles')
      .select('id, full_name, email, phone, role, created_at')
      .eq('id', data.user.id)
      .maybeSingle()
    const profile = profileData ? mapProfile(profileData as ProfileRow) : null
    if (profile?.role !== 'broker') {
      await client.auth.signOut()
      throw new Error('This account does not have broker access.')
    }
    return profile
  },

  async signOutBroker(): Promise<void> {
    if (supabase) await supabase.auth.signOut()
  },

  async updateOrderStatus(id: string, status: OrderStatus, note = ''): Promise<void> {
    const client = requireSupabase()
    const patch: Record<string, unknown> = { status }
    if (note.trim()) patch.broker_note = note.trim()
    const { error } = await client.from('orders').update(patch).eq('id', id)
    if (error) throw new Error(error.message)
  },

  async saveBrokerNote(id: string, note: string): Promise<void> {
    const client = requireSupabase()
    const { error } = await client.from('orders').update({ broker_note: note }).eq('id', id)
    if (error) throw new Error(error.message)
  },

  subscribeToChanges(onChange: () => void): () => void {
    if (!supabase) return () => {}
    let channel: RealtimeChannel | null = null
    let cancelled = false

    void (async () => {
      const broker = await brokerDataService.getCurrentBroker()
      if (cancelled || !broker) return
      channel = supabase!
        .channel('sharesorbit-broker-workspace')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, onChange)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'order_events' }, onChange)
        .subscribe()
    })()

    return () => {
      cancelled = true
      if (channel) void supabase!.removeChannel(channel)
    }
  },
}
