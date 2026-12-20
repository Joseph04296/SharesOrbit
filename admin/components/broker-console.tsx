'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Activity, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Bell, BriefcaseBusiness, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Download, Eye, FileBarChart2, Filter, LayoutDashboard, LogOut, Menu, MoreHorizontal, RefreshCw, Search, Settings, ShieldCheck, SlidersHorizontal, TrendingUp, Users, Wallet, X, XCircle } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { OrbitMark } from '@/components/orbit-mark'
import { brokerDataService, brokerProfile, formatDate, formatMWK, formatOrderRef, initialHistory, initialOrders, type BrokerOrder, type OrderStatus, type Profile, type ReferenceStock, type StatusEvent } from '@/lib/data'
import { isSupabaseConfigured } from '@/lib/supabase'

const navItems = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Orders', href: '/orders', icon: BriefcaseBusiness },
  { label: 'Clients', href: '/clients', icon: Users },
  { label: 'Reports', href: '/reports', icon: FileBarChart2 },
  { label: 'Settings', href: '/settings', icon: Settings },
]
const statusNames: Record<OrderStatus, string> = { pending: 'Pending', approved: 'Approved', executed: 'Executed', rejected: 'Rejected', cancelled: 'Cancelled' }
const ORDERS_KEY = 'sharesorbit.broker.orders.v2'
const HISTORY_KEY = 'sharesorbit.broker.history.v2'
const RANGE_OPTIONS = ['8 days', '30 days', '90 days'] as const
type RangeOption = (typeof RANGE_OPTIONS)[number]
const RANGE_DAYS: Record<RangeOption, number> = { '8 days': 8, '30 days': 30, '90 days': 90 }
type ActivityPoint = { key: string; day: string; orders: number }

function dayKey(value: Date) {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
}

function formatWindowDate(value: Date) {
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(value)
}

function activityForRange(orders: BrokerOrder[], range: RangeOption) {
  const days = RANGE_DAYS[range]
  const dated = orders
    .map((order) => ({ order, date: new Date(order.created_at) }))
    .filter(({ date }) => !Number.isNaN(date.getTime()))
  const end = dated.length ? new Date(Math.max(...dated.map(({ date }) => date.getTime()))) : new Date()
  end.setHours(0, 0, 0, 0)

  const activity: ActivityPoint[] = []
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(end)
    date.setDate(end.getDate() - offset)
    activity.push({ key: dayKey(date), day: new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(date), orders: 0 })
  }
  const counts = new Map(activity.map((point) => [point.key, point]))
  const scopedOrders: BrokerOrder[] = []
  for (const { order, date } of dated) {
    const point = counts.get(dayKey(date))
    if (!point) continue
    point.orders += 1
    scopedOrders.push(order)
  }
  return { orders: scopedOrders, activity, end }
}

function StatusBadge({ status }: { status: OrderStatus }) { return <span className={`status-badge status-${status}`}><span className="status-dot" />{statusNames[status]}</span> }
function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const initials = name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
  return <span className={`avatar avatar-${size}`} aria-label={name}>{initials}</span>
}
function PageTitle({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="page-title-row"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1>{description && <p className="page-description">{description}</p>}</div>{action}</div>
}
function Metric({ label, value, detail, icon: Icon, tone = 'teal' }: { label: string; value: string; detail: string; icon: typeof Wallet; tone?: string }) {
  return <article className="metric-card"><div className="metric-top"><span className={`metric-icon ${tone}`}><Icon size={18} /></span><span className="metric-detail">{detail}</span></div><p className="metric-value">{value}</p><p className="metric-label">{label}</p></article>
}

export function BrokerConsole({ mode = 'app' }: { mode?: 'app' | 'login' }) {
  const pathname = usePathname()
  const router = useRouter()
  const [orders, setOrders] = useState<BrokerOrder[]>(initialOrders)
  const [history, setHistory] = useState<StatusEvent[]>(initialHistory)
  const [dataReady, setDataReady] = useState(false)
  const [isBrokerAuthed, setIsBrokerAuthed] = useState(false)
  const [authReady, setAuthReady] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [sortBy, setSortBy] = useState<'date' | 'total'>('date')
  const [page, setPage] = useState(1)
  const [notice, setNotice] = useState('')
  const [noteDraft, setNoteDraft] = useState('')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [range, setRange] = useState<RangeOption>('8 days')
  const [overviewRange, setOverviewRange] = useState<RangeOption>('8 days')
  const [stocks, setStocks] = useState<ReferenceStock[]>([])
  const [refreshing, setRefreshing] = useState(false)
  const [clientSearch, setClientSearch] = useState('')
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [themeReady, setThemeReady] = useState(false)
  const [activeBroker, setActiveBroker] = useState<Profile>(brokerProfile)
  const refreshRequestRef = useRef(0)

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('sharesorbit-theme')
    if (savedTheme === 'dark' || savedTheme === 'light') setTheme(savedTheme)
    setThemeReady(true)
  }, [])
  useEffect(() => {
    if (!themeReady) return
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    window.localStorage.setItem('sharesorbit-theme', theme)
  }, [theme, themeReady])

  const reloadLocalData = useCallback(() => {
    if (isSupabaseConfigured) return
    try {
      const storedOrders = window.localStorage.getItem(ORDERS_KEY)
      const storedHistory = window.localStorage.getItem(HISTORY_KEY)
      if (storedOrders) {
        const parsed = JSON.parse(storedOrders) as BrokerOrder[]
        if (Array.isArray(parsed)) setOrders(parsed)
      }
      if (storedHistory) {
        const parsed = JSON.parse(storedHistory) as StatusEvent[]
        if (Array.isArray(parsed)) setHistory(parsed)
      }
    } catch {
      // Fall back to the built-in instruction set when local storage is unavailable.
    }
  }, [])

  const refreshSharedData = useCallback(async (showNotice = false) => {
    if (!isSupabaseConfigured) {
      setRefreshing(true)
      try {
        reloadLocalData()
        if (showNotice) setNotice('Local workspace refreshed.')
      } finally {
        setRefreshing(false)
      }
      return
    }

    const requestId = ++refreshRequestRef.current
    setRefreshing(true)
    try {
      const [nextOrders, nextHistory, nextStocks] = await Promise.all([
        brokerDataService.listOrders(),
        brokerDataService.listOrderHistory(),
        brokerDataService.listStocks().catch(() => null),
      ])
      if (requestId !== refreshRequestRef.current) return
      setOrders(nextOrders)
      setHistory(nextHistory)
      if (nextStocks) setStocks(nextStocks)
      if (showNotice) setNotice('Shared instructions refreshed.')
    } catch {
      if (requestId === refreshRequestRef.current) {
        setNotice(showNotice ? 'Unable to refresh the shared workspace.' : 'Unable to load shared instructions. Check the Supabase setup.')
      }
    } finally {
      if (requestId === refreshRequestRef.current) {
        setRefreshing(false)
        setDataReady(true)
      }
    }
  }, [reloadLocalData])

  useEffect(() => {
    reloadLocalData()
    setDataReady(true)
  }, [reloadLocalData])

  useEffect(() => {
    if (isSupabaseConfigured || !dataReady) return
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders))
  }, [dataReady, orders])

  useEffect(() => {
    if (isSupabaseConfigured || !dataReady) return
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
  }, [dataReady, history])

  useEffect(() => {
    let active = true
    async function loadBroker() {
      if (isSupabaseConfigured) {
        try {
          const profile = await brokerDataService.getCurrentBroker()
          if (active) {
            setActiveBroker(profile ?? brokerProfile)
            setIsBrokerAuthed(Boolean(profile))
          }
        } catch {
          if (active) setIsBrokerAuthed(false)
        }
      } else {
        setIsBrokerAuthed(sessionStorage.getItem('sharesorbit-broker-session') === 'broker')
      }
      if (active) setAuthReady(true)
    }
    void loadBroker()
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !authReady || !isBrokerAuthed) return
    void refreshSharedData()
  }, [authReady, isBrokerAuthed, refreshSharedData])

  useEffect(() => {
    if (!isSupabaseConfigured || !isBrokerAuthed) return
    return brokerDataService.subscribeToChanges(() => { void refreshSharedData() })
  }, [isBrokerAuthed, refreshSharedData])
  useEffect(() => { if (notice) { const timer = window.setTimeout(() => setNotice(''), 4000); return () => window.clearTimeout(timer) } }, [notice])
  useEffect(() => {
    if (!authReady) return
    if (mode === 'app' && pathname !== '/login' && !isBrokerAuthed) router.replace('/login')
    if (mode === 'login' && isBrokerAuthed) router.replace('/dashboard')
  }, [authReady, isBrokerAuthed, mode, pathname, router])

  const pending = orders.filter((order) => order.status === 'pending')
  const currentId = pathname.split('/')[2]
  const selectedOrder = pathname.startsWith('/orders/') ? orders.find((order) => order.id === currentId) : undefined
  const selectedReferenceStock = selectedOrder ? stocks.find((stock) => stock.symbol.toUpperCase() === selectedOrder.symbol.toUpperCase()) : undefined
  const displayOrders = useMemo(() => orders.filter((order) => {
    const text = `${order.id} ${formatOrderRef(order.id)} ${order.client_name} ${order.company_name} ${order.symbol}`.toLowerCase()
    return text.includes(search.toLowerCase()) && (statusFilter === 'all' || order.status === statusFilter) && (typeFilter === 'all' || order.type === typeFilter)
  }).sort((a, b) => sortBy === 'date' ? Date.parse(b.created_at) - Date.parse(a.created_at) : b.estimated_total - a.estimated_total), [orders, search, statusFilter, typeFilter, sortBy])
  const paginatedOrders = displayOrders.slice((page - 1) * 7, page * 7)
  const clients = useMemo(() => Array.from(new Map(orders.map((order) => [order.user_id, { id: order.user_id, name: order.client_name, email: order.client_email, phone: order.phone, since: order.created_at }])).values()), [orders])
  const selectedClientId = pathname.split('/')[2]
  const selectedClient = clients.find((client) => client.id === selectedClientId)
  const currentSection = navItems.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))?.label || 'Overview'

  async function transitionOrder(order: BrokerOrder, next: OrderStatus, reason = '') {
    const allowed: Record<OrderStatus, OrderStatus[]> = { pending: ['approved', 'rejected', 'cancelled'], approved: ['executed', 'cancelled'], executed: [], rejected: [], cancelled: [] }
    if (!allowed[order.status].includes(next)) return
    const note = reason.trim()
    if (next === 'rejected' && !note) { setNotice('A reason is required to reject an instruction.'); return }
    const now = new Date().toISOString()
    const eventId = `event-${Date.now()}`
    setOrders((items) => items.map((item) => item.id === order.id ? { ...item, status: next, broker_note: note || item.broker_note, updated_at: now } : item))
    setHistory((items) => [...items, { id: eventId, order_id: order.id, previous_status: order.status, new_status: next, changed_by: activeBroker.full_name, note: note || `Order marked ${statusNames[next].toLowerCase()} by broker.`, created_at: now }])

    if (isSupabaseConfigured) {
      try {
        await brokerDataService.updateOrderStatus(order.id, next, note)
      } catch (error) {
        setOrders((items) => items.map((item) => item.id === order.id ? order : item))
        setHistory((items) => items.filter((event) => event.id !== eventId))
        setNotice(`Unable to update ${formatOrderRef(order.id)}: ${error instanceof Error ? error.message : 'try again.'}`)
        return
      }
    }

    setNotice(`${formatOrderRef(order.id)} marked ${statusNames[next].toLowerCase()}.`)
    setNoteDraft('')
  }

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail) || loginPassword.length < 8) { setLoginError('Enter a valid email and a password of at least 8 characters.'); return }
    setLoginError('')
    if (isSupabaseConfigured) {
      try {
        const profile = await brokerDataService.signInBroker(loginEmail, loginPassword)
        setActiveBroker(profile)
        setIsBrokerAuthed(true)
        router.replace('/dashboard')
      } catch (error) {
        setLoginError(error instanceof Error ? error.message : 'Unable to sign in.')
      }
      return
    }
    sessionStorage.setItem('sharesorbit-broker-session', 'broker')
    setIsBrokerAuthed(true)
    router.replace('/dashboard')
  }
  async function logout() {
    if (isSupabaseConfigured) await brokerDataService.signOutBroker().catch(() => {})
    sessionStorage.removeItem('sharesorbit-broker-session')
    refreshRequestRef.current += 1
    setRefreshing(false)
    setIsBrokerAuthed(false)
    setStocks([])
    router.replace('/login')
  }
  function confirmAction(order: BrokerOrder, status: OrderStatus) {
    const reason = status === 'rejected' ? window.prompt('Enter a reason for rejecting this instruction:') : ''
    if (status === 'rejected' && !reason?.trim()) { if (reason !== null) setNotice('A rejection reason is required.'); return }
    const promptText = status === 'executed' ? 'Confirm that this instruction has been processed. This does not place a trade on an exchange.' : `Confirm ${status} for ${formatOrderRef(order.id)}?`
    if (window.confirm(promptText)) void transitionOrder(order, status, reason || '')
  }

  async function saveNote() {
    if (!selectedOrder || !noteDraft.trim()) return
    const current = selectedOrder
    const nextNote = [current.broker_note, noteDraft.trim()].filter(Boolean).join('\n')
    const now = new Date().toISOString()
    const eventId = `note-${Date.now()}`
    setOrders((items) => items.map((item) => item.id === current.id ? { ...item, broker_note: nextNote, updated_at: now } : item))
    setHistory((items) => [...items, { id: eventId, order_id: current.id, previous_status: current.status, new_status: current.status, changed_by: activeBroker.full_name, note: noteDraft.trim(), created_at: now }])

    if (isSupabaseConfigured) {
      try {
        await brokerDataService.saveBrokerNote(current.id, nextNote)
      } catch (error) {
        setOrders((items) => items.map((item) => item.id === current.id ? current : item))
        setHistory((items) => items.filter((event) => event.id !== eventId))
        setNotice(`Unable to save note for ${formatOrderRef(current.id)}: ${error instanceof Error ? error.message : 'try again.'}`)
        return
      }
    }

    setNoteDraft('')
    setNotice('Broker note saved.')
  }

  if (mode === 'login' || pathname === '/login') return <LoginPage email={loginEmail} setEmail={setLoginEmail} password={loginPassword} setPassword={setLoginPassword} showPassword={showPassword} setShowPassword={setShowPassword} error={loginError} signIn={signIn} />
  if (!isBrokerAuthed) return <div className="screen-loader" aria-label="Loading broker console"><span /></div>

  const pageContent = pathname === '/dashboard' || pathname === '/' ? <Overview orders={orders} pending={pending} range={overviewRange} setRange={setOverviewRange} onSelect={(id) => router.push(`/orders/${id}`)} />
    : pathname === '/orders' ? <OrdersPage orders={orders} displayOrders={displayOrders} shownOrders={paginatedOrders} pending={pending} search={search} setSearch={(value) => { setSearch(value); setPage(1) }} statusFilter={statusFilter} setStatusFilter={(value) => { setStatusFilter(value); setPage(1) }} typeFilter={typeFilter} setTypeFilter={(value) => { setTypeFilter(value); setPage(1) }} sortBy={sortBy} setSortBy={setSortBy} page={page} setPage={setPage} onSelect={(id) => router.push(`/orders/${id}`)} />
    : pathname.startsWith('/orders/') ? selectedOrder ? <OrderDetail order={selectedOrder} history={history.filter((event) => event.order_id === selectedOrder.id).sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))} referenceStock={selectedReferenceStock} noteDraft={noteDraft} setNoteDraft={setNoteDraft} onTransition={confirmAction} onSaveNote={saveNote} /> : <EmptyPage title="Order not found" description="This instruction may have been removed or the reference is incorrect." />
    : pathname === '/clients' ? <ClientsPage clients={clients} orders={orders} search={clientSearch} setSearch={setClientSearch} onSelect={(id) => router.push(`/clients/${id}`)} />
    : pathname.startsWith('/clients/') ? selectedClient ? <ClientDetail client={selectedClient} orders={orders.filter((order) => order.user_id === selectedClient.id)} onOrder={(id) => router.push(`/orders/${id}`)} /> : <EmptyPage title="Client not found" description="No client record matched this profile." />
    : pathname === '/reports' ? <ReportsPage orders={orders} range={range} setRange={setRange} />
    : pathname === '/settings' ? <SettingsPage broker={activeBroker} stocks={stocks} onLogout={logout} theme={theme} onThemeChange={setTheme} /> : <Overview orders={orders} pending={pending} range={overviewRange} setRange={setOverviewRange} onSelect={(id) => router.push(`/orders/${id}`)} />

  return <div className="app-frame">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <Link className="brand" href="/dashboard" aria-label="SharesOrbit broker console home"><span className="brand-mark"><OrbitMark size={22} /></span><span className="brand-copy"><strong>SharesOrbit</strong><small>BROKER CONSOLE</small></span></Link>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">{navItems.map(({ label, href, icon: Icon }) => <Link key={href} href={href} onClick={() => setMobileNav(false)} className={`nav-link ${currentSection === label ? 'active' : ''}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span>{label === 'Orders' && pending.length > 0 && <span className="nav-count">{pending.length}</span>}</Link>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-icon"><CircleHelp size={16} /></span><p><strong>Need a hand?</strong><span>Visit the broker guide</span></p><ArrowRight size={15} /></div><div className="profile-row"><Avatar name={activeBroker.full_name} /><span className="profile-copy"><strong>{activeBroker.full_name}</strong><small>Broker administrator</small></span><button className="icon-button profile-more" onClick={logout} aria-label="Sign out"><MoreHorizontal size={18} /></button></div></div>
    </aside>
    {mobileNav && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
    <main className="main-area"><header className="topbar"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={20} /></button><div className="breadcrumbs"><span>Broker console</span><ChevronRight size={14} /><strong>{currentSection}</strong>{pathname.startsWith('/orders/') && <><ChevronRight size={14} /><strong>Order details</strong></>}</div><div className="topbar-actions"><button className="icon-button" aria-label="Refresh workspace" disabled={refreshing} onClick={() => void refreshSharedData(true)}><RefreshCw size={18} /></button><span className="workspace-chip">{isSupabaseConfigured ? 'Shared workspace' : 'Local workspace'}</span><button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotice(`${pending.length} instructions are waiting for review.`)}><Bell size={18} /><i /></button><span className="topbar-divider" /><Avatar name={activeBroker.full_name} size="sm" /><button className="icon-button topbar-chevron" aria-label="Sign out" onClick={logout}><ChevronDown size={16} /></button></div></header><div className="content-area">{pageContent}</div><footer className="app-footer"><span>SharesOrbit Broker Console</span><span>Instruction review workspace</span></footer></main>
    {notice && <div className="toast-notice" role="status"><CheckCircle2 size={17} />{notice}<button className="toast-close" onClick={() => setNotice('')} aria-label="Dismiss notification"><X size={15} /></button></div>}
  </div>
}

function Overview({ orders, pending, range, setRange, onSelect }: { orders: BrokerOrder[]; pending: BrokerOrder[]; range: RangeOption; setRange: (value: RangeOption) => void; onSelect: (id: string) => void }) {
  const { orders: periodOrders, activity, end } = useMemo(() => activityForRange(orders, range), [orders, range])
  const periodPending = periodOrders.filter((order) => order.status === 'pending')
  const periodApproved = periodOrders.filter((order) => order.status === 'approved')
  const periodExecuted = periodOrders.filter((order) => order.status === 'executed')
  const distribution = [{ name: 'Buy instructions', value: periodOrders.filter((order) => order.type === 'buy').length }, { name: 'Sell instructions', value: periodOrders.filter((order) => order.type === 'sell').length }]
  return <div className="page-stack"><div className="welcome-row"><div><p className="eyebrow">{new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(new Date()).toUpperCase()}</p><h1>Good morning, Broker.</h1><p className="page-description">Here&apos;s what&apos;s happening with your orders and clients today.</p></div><Link className="button-primary" href="/orders"><BriefcaseBusiness size={16} />Review orders <ArrowRight size={16} /></Link></div>
    <section className="metrics-grid" aria-label="Order statistics"><Metric label="Total orders" value={String(periodOrders.length).padStart(2, '0')} detail={`Last ${range}`} icon={Wallet} /><Metric label="Pending review" value={String(periodPending.length).padStart(2, '0')} detail={`Last ${range}`} icon={Clock3} tone="amber" /><Metric label="Approved" value={String(periodApproved.length).padStart(2, '0')} detail={`Last ${range}`} icon={CheckCircle2} tone="blue" /><Metric label="Executed" value={String(periodExecuted.length).padStart(2, '0')} detail={`Last ${range}`} icon={TrendingUp} tone="green" /></section>
    <section className="overview-charts"><article className="panel activity-panel"><div className="panel-heading"><div><h2>Order activity</h2><p>Instructions submitted · ending {formatWindowDate(end)}</p></div><select className="select-control compact-select" aria-label="Order activity period" value={range} onChange={(event) => setRange(event.target.value as RangeOption)}>{RANGE_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={activity} margin={{ top: 16, right: 8, left: -16, bottom: 0 }}><defs><linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#00BFA5" stopOpacity={0.16} /><stop offset="100%" stopColor="#00BFA5" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#183A36" vertical={false} /><XAxis dataKey="day" interval={range === '8 days' ? 0 : range === '30 days' ? 4 : 14} tickLine={false} axisLine={false} tick={{ fill: '#718986', fontSize: 11 }} dy={8} /><YAxis tickLine={false} axisLine={false} tick={{ fill: '#718986', fontSize: 11 }} width={32} /><Tooltip contentStyle={{ border: '1px solid #183A36', borderRadius: 9, fontSize: 12, boxShadow: 'none' }} /><Area type="monotone" dataKey="orders" stroke="#00BFA5" strokeWidth={2.5} fill="url(#activityFill)" activeDot={{ r: 4, strokeWidth: 0 }} /></AreaChart></ResponsiveContainer></div></article>
      <article className="panel distribution-panel"><div className="panel-heading"><div><h2>Instruction mix</h2><p>Buy and sell distribution</p></div><button className="icon-button" aria-label="More chart options"><MoreHorizontal size={19} /></button></div><div className="distribution-body"><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={distribution} dataKey="value" nameKey="name" innerRadius="70%" outerRadius="92%" paddingAngle={4} stroke="none">{distribution.map((entry, index) => <Cell key={entry.name} fill={index === 0 ? '#00BFA5' : '#718986'} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{periodOrders.length}</strong><span>orders</span></div></div><div className="legend-list"><div><span className="legend-dot buy-dot" /><span>Buy</span><strong>{distribution[0].value}</strong></div><div><span className="legend-dot sell-dot" /><span>Sell</span><strong>{distribution[1].value}</strong></div><p className="chart-footnote">Based on all submitted instructions</p></div></div></article></section>
    <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent orders</h2><p>Latest investor instructions submitted through mobile</p></div><Link href="/orders" className="text-link">View all orders <ArrowRight size={15} /></Link></div><OrdersTable orders={periodOrders.slice(0, 5)} compact onSelect={onSelect} /></section>
    <section className="attention-strip"><span className="attention-icon"><Clock3 size={18} /></span><div><strong>{pending.length} instructions need review</strong><p>Review pending instructions before they age.</p></div><Link href="/orders?status=pending" className="attention-link">Open review queue <ArrowRight size={15} /></Link></section>
  </div>
}

function OrdersTable({ orders, onSelect, compact = false }: { orders: BrokerOrder[]; onSelect: (id: string) => void; compact?: boolean }) {
  if (!orders.length) return <div className="empty-state"><span className="empty-icon"><Search size={19} /></span><strong>No instructions found</strong><p>Try adjusting your search or filters.</p></div>
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>Order reference</th><th>Client</th><th>Company</th><th>Type</th><th className="number-cell">Units</th><th className="number-cell">Estimated total</th><th>Submitted</th><th>Status</th><th aria-label="Actions" /></tr></thead><tbody>{orders.map((order) => <tr key={order.id} onClick={() => onSelect(order.id)} className="clickable-row"><td><button className="reference-link" onClick={(event) => { event.stopPropagation(); onSelect(order.id) }}>{formatOrderRef(order.id)}</button></td><td><div className="table-client"><Avatar name={order.client_name} size="sm" /><span>{order.client_name}</span></div></td><td><div className="company-cell"><strong>{order.symbol}</strong><span>{order.company_name}</span></div></td><td><span className={`type-label ${order.type.toLowerCase()}`}>{order.type.toUpperCase()}</span></td><td className="number-cell">{order.units.toLocaleString()}</td><td className="number-cell money-cell">{formatMWK(order.estimated_total)}</td><td>{formatDate(order.created_at)}</td><td><StatusBadge status={order.status} /></td><td><button className="icon-button row-action" aria-label={`View ${formatOrderRef(order.id)}`} onClick={(event) => { event.stopPropagation(); onSelect(order.id) }}><ArrowRight size={16} /></button></td></tr>)}</tbody></table></div>
}

function OrdersPage({ orders, displayOrders, shownOrders, pending, search, setSearch, statusFilter, setStatusFilter, typeFilter, setTypeFilter, sortBy, setSortBy, page, setPage, onSelect }: { orders: BrokerOrder[]; displayOrders: BrokerOrder[]; shownOrders: BrokerOrder[]; pending: BrokerOrder[]; search: string; setSearch: (value: string) => void; statusFilter: string; setStatusFilter: (value: string) => void; typeFilter: string; setTypeFilter: (value: string) => void; sortBy: 'date' | 'total'; setSortBy: (value: 'date' | 'total') => void; page: number; setPage: (value: number) => void; onSelect: (id: string) => void }) {
  const filters = ['all', 'pending', 'approved', 'executed', 'rejected', 'cancelled']
  const pages = Math.max(1, Math.ceil(displayOrders.length / 7))
  const sum = orders.reduce((total, order) => total + order.estimated_total, 0)
  return <div className="page-stack"><PageTitle eyebrow="INSTRUCTION WORKSPACE" title="Order management" description="Review and process investor instructions." action={<button className="button-secondary" onClick={() => downloadCsv(orders)}><Download size={16} />Export CSV</button>} />
    <div className="order-summary"><div><span className="summary-label">All instructions</span><strong>{orders.length}</strong></div><span className="summary-separator" /><div><span className="summary-label">Awaiting review</span><strong className="text-amber">{pending.length}</strong></div><span className="summary-separator" /><div><span className="summary-label">Estimated value</span><strong>{formatMWK(sum)}</strong></div><div className="summary-context"><span className="context-dot" />Workspace instructions</div></div>
    <section className="panel order-workspace"><div className="filter-tabs" role="tablist" aria-label="Filter orders by status">{filters.map((filter) => <button key={filter} role="tab" aria-selected={statusFilter === filter} className={`filter-tab ${statusFilter === filter ? 'selected' : ''}`} onClick={() => setStatusFilter(filter)}>{filter === 'all' ? 'All orders' : statusNames[filter as OrderStatus]}<span>{filter === 'all' ? orders.length : orders.filter((order) => order.status === filter).length}</span></button>)}</div>
      <div className="table-toolbar"><label className="search-box"><Search size={17} /><input aria-label="Search instructions" placeholder="Search by client, company or reference..." value={search} onChange={(event) => setSearch(event.target.value)} />{search && <button aria-label="Clear search" className="bare-button" onClick={() => setSearch('')}><X size={15} /></button>}</label><div className="toolbar-filters"><label className="filter-select"><Filter size={15} /><select aria-label="Filter by instruction type" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option value="all">All types</option><option value="buy">Buy</option><option value="sell">Sell</option></select><ChevronDown size={14} /></label><label className="filter-select"><SlidersHorizontal size={15} /><select aria-label="Sort orders" value={sortBy} onChange={(event) => setSortBy(event.target.value as 'date' | 'total')}><option value="date">Newest first</option><option value="total">Highest value</option></select><ChevronDown size={14} /></label></div></div>
      <OrdersTable orders={shownOrders} onSelect={onSelect} /><div className="table-pagination"><span>Showing <strong>{displayOrders.length ? (page - 1) * 7 + 1 : 0}–{Math.min(page * 7, displayOrders.length)}</strong> of <strong>{displayOrders.length}</strong> instructions</span><div className="pagination-actions"><button className="icon-button pagination-button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(Math.max(1, page - 1))}><ChevronLeft size={17} /></button><span>Page {page} of {pages}</span><button className="icon-button pagination-button" aria-label="Next page" disabled={page >= pages} onClick={() => setPage(Math.min(pages, page + 1))}><ChevronRight size={17} /></button></div></div></section>
  </div>
}

function OrderDetail({ order, history, referenceStock, noteDraft, setNoteDraft, onTransition, onSaveNote }: { order: BrokerOrder; history: StatusEvent[]; referenceStock?: ReferenceStock; noteDraft: string; setNoteDraft: (value: string) => void; onTransition: (order: BrokerOrder, status: OrderStatus) => void; onSaveNote: () => void }) {
  const canReview = order.status === 'pending'
  const canProcess = order.status === 'approved'
  const visibleHistory = [...history].reverse()
  const priceDifference = referenceStock ? referenceStock.price - order.price : 0
  const differenceText = `${priceDifference > 0 ? '+' : priceDifference < 0 ? '-' : ''}${formatMWK(Math.abs(priceDifference))}`
  return <div className="page-stack"><Link href="/orders" className="back-link"><ArrowLeft size={16} />Back to orders</Link><PageTitle eyebrow="ORDER DETAILS" title={formatOrderRef(order.id)} description="Review the instruction details and processing history." action={<StatusBadge status={order.status} />} />
    <div className="detail-layout"><div className="detail-main"><section className="panel detail-card"><div className="detail-card-header"><div><p className="eyebrow">INSTRUCTION SUMMARY</p><h2>{order.type === 'buy' ? 'Buy' : 'Sell'} {order.symbol}</h2><p>{order.company_name}</p></div><span className={`instruction-icon ${order.type.toLowerCase()}`}>{order.type === 'buy' ? <ArrowDownRight size={21} /> : <ArrowUpRight size={21} />}</span></div><div className="detail-values"><div><span>Units</span><strong>{order.units.toLocaleString()}</strong></div><div><span>Est. price per share</span><strong>{formatMWK(order.price)}</strong></div><div><span>Estimated total</span><strong>{formatMWK(order.estimated_total)}</strong></div><div><span>Submitted</span><strong>{formatDate(order.created_at)}</strong></div></div>{referenceStock && <div className="detail-values"><div><span>Current reference price</span><strong>{formatMWK(referenceStock.price)}</strong></div><div><span>Reference minus submitted</span><strong>{differenceText}</strong></div><div><span>Reference updated</span><strong>{formatDate(referenceStock.updated_at)}</strong></div></div>}<div className="review-note"><CircleHelp size={15} /><span>Estimated values are broker review figures. This instruction is not an exchange transaction.</span></div></section>
      <section className="panel detail-card"><div className="section-heading"><div><p className="eyebrow">INVESTOR</p><h2>Client information</h2></div><Link href={`/clients/${order.user_id}`} className="text-link">View profile <ArrowRight size={14} /></Link></div><div className="client-summary"><Avatar name={order.client_name} /><div><strong>{order.client_name}</strong><span>{order.client_email}</span><span>{order.phone}</span></div><span className="client-id">{order.user_id.toUpperCase()}</span></div></section>
      <section className="panel detail-card"><div className="section-heading"><div><p className="eyebrow">BROKER RECORD</p><h2>Broker notes</h2></div><span className="subtle-caption">Visible to broker only</span></div>{order.broker_note && <div className="existing-note">{order.broker_note}</div>}<label className="sr-only" htmlFor="broker-note">Add a broker note</label><textarea id="broker-note" className="note-input" placeholder="Add a note about your review or processing..." value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} /><div className="note-footer"><span>Notes are saved in this broker workspace.</span><button className="button-secondary button-small" disabled={!noteDraft.trim()} onClick={onSaveNote}><Check size={15} />Save note</button></div></section></div>
      <aside className="detail-side"><section className="panel action-card"><p className="eyebrow">BROKER ACTIONS</p>{canReview ? <><p className="action-copy">Review the investor&apos;s instruction before making a decision.</p><button className="button-primary full-button" onClick={() => onTransition(order, 'approved')}><Check size={16} />Approve instruction</button><button className="button-danger full-button" onClick={() => onTransition(order, 'rejected')}><XCircle size={16} />Reject instruction</button></> : canProcess ? <><p className="action-copy">Approved. Mark executed only after processing is recorded by the broker.</p><button className="button-primary full-button" onClick={() => onTransition(order, 'executed')}><CheckCircle2 size={16} />Mark as executed</button><button className="button-secondary full-button" onClick={() => onTransition(order, 'cancelled')}><X size={16} />Cancel instruction</button></> : <div className="read-only-state"><ShieldCheck size={18} /><span>This instruction is {statusNames[order.status].toLowerCase()}. No further actions are available.</span></div>}<p className="workflow-caption">Approval is not execution. No exchange trade is placed from this console.</p></section>
        <section className="panel history-card"><div className="section-heading"><div><p className="eyebrow">AUDIT TRAIL</p><h2>Order history</h2></div></div><div className="timeline">{visibleHistory.map((event, index) => <div className="timeline-item" key={event.id}><span className={`timeline-marker ${event.new_status}`}><span /></span><div><strong>{event.previous_status ? `${statusNames[event.new_status]} status` : 'Instruction submitted'}</strong><p>{event.note}</p><span className="timeline-meta">{event.changed_by} · {new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(event.created_at))}</span></div></div>)}</div></section></aside></div>
  </div>
}

function ClientsPage({ clients, orders, search, setSearch, onSelect }: { clients: { id: string; name: string; email: string; phone: string; since: string }[]; orders: BrokerOrder[]; search: string; setSearch: (value: string) => void; onSelect: (id: string) => void }) {
  const filtered = clients.filter((client) => `${client.name} ${client.email} ${client.id}`.toLowerCase().includes(search.toLowerCase()))
  return <div className="page-stack"><PageTitle eyebrow="INVESTOR DIRECTORY" title="Clients" description="Registered investor accounts and their instruction activity." /><section className="metrics-grid client-metrics"><Metric label="Registered clients" value={String(clients.length).padStart(2, '0')} detail="Registered investors" icon={Users} /><Metric label="With active instructions" value={String(new Set(orders.filter((order) => ['pending', 'approved'].includes(order.status)).map((order) => order.user_id)).size).padStart(2, '0')} detail="Pending or approved" icon={Activity} tone="blue" /><Metric label="Total instructions" value={String(orders.length).padStart(2, '0')} detail="Across all clients" icon={BriefcaseBusiness} /></section><section className="panel client-directory"><div className="directory-toolbar"><div><h2>Client directory</h2><p>{clients.length} registered investor accounts</p></div><label className="search-box client-search"><Search size={17} /><input placeholder="Search clients..." aria-label="Search clients" value={search} onChange={(event) => setSearch(event.target.value)} /></label></div><div className="table-scroll"><table className="data-table"><thead><tr><th>Client</th><th>Contact</th><th>Registered</th><th>Orders</th><th>Pending</th><th>Executed</th><th /></tr></thead><tbody>{filtered.map((client) => { const clientOrders = orders.filter((order) => order.user_id === client.id); return <tr key={client.id} className="clickable-row" onClick={() => onSelect(client.id)}><td><div className="table-client"><Avatar name={client.name} size="sm" /><span>{client.name}</span></div></td><td><div className="company-cell"><strong className="normal-weight">{client.email}</strong><span>{client.phone}</span></div></td><td>{formatDate(client.since)}</td><td>{clientOrders.length}</td><td>{clientOrders.filter((order) => order.status === 'pending').length}</td><td>{clientOrders.filter((order) => order.status === 'executed').length}</td><td><button className="icon-button row-action" aria-label={`View ${client.name}`}><ArrowRight size={16} /></button></td></tr>})}</tbody></table></div>{!filtered.length && <div className="empty-state"><strong>No clients found</strong><p>Try a different search term.</p></div>}</section><p className="read-only-caption"><ShieldCheck size={15} />Client records are read-only in the broker console.</p></div>
}

function ClientDetail({ client, orders, onOrder }: { client: { id: string; name: string; email: string; phone: string; since: string }; orders: BrokerOrder[]; onOrder: (id: string) => void }) {
  return <div className="page-stack"><Link href="/clients" className="back-link"><ArrowLeft size={16} />Back to clients</Link><PageTitle eyebrow="CLIENT PROFILE" title={client.name} description="Investor account overview and instruction history." /><div className="client-detail-grid"><section className="panel profile-card"><div className="profile-hero"><Avatar name={client.name} /><div><h2>{client.name}</h2><span>Investor account</span></div></div><div className="profile-fields"><div><span>Email address</span><strong>{client.email}</strong></div><div><span>Phone number</span><strong>{client.phone}</strong></div><div><span>Client reference</span><strong>{client.id.toUpperCase()}</strong></div><div><span>Registered</span><strong>{formatDate(client.since)}</strong></div></div></section><section className="metrics-grid vertical-metrics"><Metric label="Submitted instructions" value={String(orders.length).padStart(2, '0')} detail="All time" icon={BriefcaseBusiness} /><Metric label="Pending review" value={String(orders.filter((order) => order.status === 'pending').length).padStart(2, '0')} detail="Awaiting broker" icon={Clock3} tone="amber" /><Metric label="Executed / rejected" value={String(orders.filter((order) => ['executed', 'rejected'].includes(order.status)).length).padStart(2, '0')} detail="Finalized records" icon={CheckCircle2} tone="green" /></section></div><section className="panel recent-panel"><div className="panel-heading"><div><h2>Instruction history</h2><p>Every instruction submitted by this client</p></div></div><OrdersTable orders={orders} onSelect={onOrder} /></section></div>
}

function ReportsPage({ orders, range, setRange }: { orders: BrokerOrder[]; range: RangeOption; setRange: (value: RangeOption) => void }) {
  const { orders: periodOrders, activity, end } = useMemo(() => activityForRange(orders, range), [orders, range])
  const total = periodOrders.length
  const distribution = [{ name: 'Buy', value: periodOrders.filter((order) => order.type === 'buy').length }, { name: 'Sell', value: periodOrders.filter((order) => order.type === 'sell').length }]
  const statuses: OrderStatus[] = ['pending', 'approved', 'executed', 'rejected', 'cancelled']
  const statusColors: Record<OrderStatus, string> = { pending: '#75F7FF', approved: '#00D6B5', executed: '#00BFA5', rejected: '#A0B9B5', cancelled: '#718986' }
  const companies = Array.from(new Map(periodOrders.map((order) => [order.symbol, { symbol: order.symbol, company: order.company_name, count: periodOrders.filter((entry) => entry.symbol === order.symbol).length, volume: periodOrders.filter((entry) => entry.symbol === order.symbol).reduce((total, entry) => total + entry.units, 0) }])).values()).sort((a, b) => b.count - a.count).slice(0, 5)
  const clientActivity = Array.from(new Map(periodOrders.map((order) => [order.user_id, { name: order.client_name, count: periodOrders.filter((entry) => entry.user_id === order.user_id).length, value: periodOrders.filter((entry) => entry.user_id === order.user_id).reduce((total, entry) => total + entry.estimated_total, 0) }])).values()).sort((a, b) => b.count - a.count).slice(0, 5)
  return <div className="page-stack"><PageTitle eyebrow="BROKER INSIGHTS" title="Reports & analytics" description="Understand instruction activity across your broker queue." action={<button className="button-secondary" onClick={() => downloadCsv(periodOrders)}><Download size={16} />Export report</button>} /><div className="report-toolbar"><div className="report-disclaimer"><span className="context-dot" />Calculated from submitted instructions · ending {formatWindowDate(end)}</div><label className="filter-select"><CalendarDays size={15} /><select aria-label="Report date range" value={range} onChange={(event) => setRange(event.target.value as RangeOption)}>{RANGE_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={14} /></label></div><div className="metrics-grid reports-metrics"><Metric label="Total instructions" value={String(total)} detail="Across selected period" icon={BriefcaseBusiness} /><Metric label="Buy instructions" value={String(distribution[0].value)} detail={`${total ? Math.round(distribution[0].value / total * 100) : 0}% of total`} icon={ArrowDownRight} /><Metric label="Sell instructions" value={String(distribution[1].value)} detail={`${total ? Math.round(distribution[1].value / total * 100) : 0}% of total`} icon={ArrowUpRight} tone="blue" /><Metric label="Estimated volume" value={formatMWK(periodOrders.reduce((value, order) => value + order.estimated_total, 0))} detail="Submitted estimates" icon={Wallet} tone="green" /></div><div className="report-charts"><section className="panel report-chart-panel"><div className="panel-heading"><div><h2>Order activity</h2><p>Daily investor instructions</p></div></div><div className="chart-wrap report-chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={activity} margin={{ top: 16, right: 8, left: -16, bottom: 0 }}><defs><linearGradient id="reportFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#00BFA5" stopOpacity={0.16} /><stop offset="100%" stopColor="#00BFA5" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#183A36" vertical={false} /><XAxis dataKey="day" interval={range === '8 days' ? 0 : range === '30 days' ? 4 : 14} tickLine={false} axisLine={false} tick={{ fill: '#718986', fontSize: 11 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: '#718986', fontSize: 11 }} width={32} /><Tooltip /><Area type="monotone" dataKey="orders" stroke="#00BFA5" strokeWidth={2.5} fill="url(#reportFill)" /></AreaChart></ResponsiveContainer></div></section><section className="panel status-report"><div className="panel-heading"><div><h2>By status</h2><p>Instruction distribution</p></div></div><div className="status-breakdown">{statuses.map((status) => { const count = periodOrders.filter((order) => order.status === status).length; return <div className="status-breakdown-row" key={status}><div><span className="legend-dot" style={{ backgroundColor: statusColors[status] }} /><span>{statusNames[status]}</span><strong>{count}</strong></div><div className="progress-track"><span style={{ width: `${total ? count / total * 100 : 0}%`, backgroundColor: statusColors[status] }} /></div></div>})}</div></section></div><div className="report-tables"><section className="panel report-list"><div className="panel-heading"><div><h2>Most requested companies</h2><p>Ranked by instruction count</p></div></div>{companies.map((company, index) => <div className="rank-row" key={company.symbol}><span className="rank-number">{index + 1}</span><div className="rank-copy"><strong>{company.symbol}</strong><span>{company.company}</span></div><div className="rank-stat"><strong>{company.count}</strong><span>{company.volume.toLocaleString()} units</span></div></div>)}</section><section className="panel report-list"><div className="panel-heading"><div><h2>Client activity</h2><p>Most active investor accounts</p></div></div>{clientActivity.map((client, index) => <div className="rank-row" key={client.name}><span className="rank-number">{index + 1}</span><Avatar name={client.name} size="sm" /><div className="rank-copy"><strong>{client.name}</strong><span>{client.count} instruction{client.count > 1 ? 's' : ''}</span></div><div className="rank-stat"><strong>{formatMWK(client.value)}</strong><span>Est. value</span></div></div>)}</section></div></div>
}

function SettingsPage({ broker, stocks, onLogout, theme, onThemeChange }: { broker: Profile; stocks: ReferenceStock[]; onLogout: () => void; theme: 'light' | 'dark'; onThemeChange: (theme: 'light' | 'dark') => void }) {
  return <div className="page-stack"><PageTitle eyebrow="ACCOUNT & PREFERENCES" title="Settings" description="Manage your broker profile and console preferences." /><div className="settings-layout"><div className="settings-main"><section className="panel settings-card"><div className="section-heading"><div><p className="eyebrow">BROKER PROFILE</p><h2>Account information</h2></div><span className="readonly-chip"><ShieldCheck size={13} />Read only</span></div><div className="settings-profile"><Avatar name={broker.full_name} /><div><strong>{broker.full_name}</strong><span>Broker administrator</span></div></div><div className="profile-fields"><div><span>Full name</span><strong>{broker.full_name}</strong></div><div><span>Email address</span><strong>{broker.email}</strong></div><div><span>Phone number</span><strong>{broker.phone}</strong></div><div><span>Account role</span><strong>Broker</strong></div></div></section><section className="panel settings-card"><div className="section-heading"><div><p className="eyebrow">PREFERENCES</p><h2>Appearance</h2></div></div><div className="preference-row appearance-row"><span><strong>Console theme</strong><small>Choose the appearance that works best for you.</small></span><div className="theme-options" role="group" aria-label="Console theme"><button type="button" className={`theme-option ${theme === 'light' ? 'selected' : ''}`} aria-pressed={theme === 'light'} onClick={() => onThemeChange('light')}>Light</button><button type="button" className={`theme-option ${theme === 'dark' ? 'selected' : ''}`} aria-pressed={theme === 'dark'} onClick={() => onThemeChange('dark')}>Dark</button></div></div></section><section className="panel settings-card"><div className="section-heading"><div><p className="eyebrow">PREFERENCES</p><h2>Notifications</h2></div></div><label className="preference-row"><span><strong>New instruction alerts</strong><small>Get notified when a client submits a new instruction.</small></span><input type="checkbox" defaultChecked aria-label="New instruction alerts" /></label><label className="preference-row"><span><strong>Status update reminders</strong><small>Receive a reminder about approved instructions awaiting processing.</small></span><input type="checkbox" defaultChecked aria-label="Status update reminders" /></label></section><section className="panel settings-card"><div className="section-heading"><div><p className="eyebrow">MARKET REFERENCE</p><h2>Reference prices</h2></div><span className="readonly-chip"><ShieldCheck size={13} />Read only</span></div>{stocks.length ? <div>{stocks.slice(0, 8).map((stock) => <div className="rank-row" key={stock.id}><span className="rank-number">{stock.symbol.slice(0, 3).toUpperCase()}</span><div className="rank-copy"><strong>{stock.symbol}</strong><span>{stock.name}</span></div><div className="rank-stat"><strong>{formatMWK(stock.price)}</strong><span>{stock.change_percent >= 0 ? '+' : ''}{stock.change_percent.toFixed(2)}%</span></div></div>)}</div> : <p className="about-copy">No reference prices are available.</p>}</section><section className="panel settings-card"><div className="section-heading"><div><p className="eyebrow">APPLICATION</p><h2>About SharesOrbit</h2></div></div><p className="about-copy">SharesOrbit Broker Console is a school project for managing investor instructions in the Malawi Stock Exchange experience. No live market data, trades, or payments are connected.</p><div className="app-version"><span>Version</span><strong>0.1.0</strong></div></section></div><aside className="settings-side"><section className="panel session-card"><span className="session-icon"><ShieldCheck size={20} /></span><h2>Broker session</h2><p>You are signed in with broker access. Instruction decisions are recorded in the workspace audit trail.</p><button className="button-secondary full-button" onClick={onLogout}><LogOut size={16} />Sign out</button></section><section className="panel integration-card"><p className="eyebrow">BACKEND STATUS</p>{isSupabaseConfigured ? <><h2>Shared workspace</h2><p>Orders, client profiles, audit events, and reference prices are read from Supabase.</p><span className="integration-pill"><span />Connected</span></> : <><h2>Local workspace</h2><p>Workspace data is stored in this browser until Supabase is configured.</p><span className="integration-pill"><span />Local</span></>}</section></aside></div></div>
}

function LoginPage({ email, setEmail, password, setPassword, showPassword, setShowPassword, error, signIn }: { email: string; setEmail: (value: string) => void; password: string; setPassword: (value: string) => void; showPassword: boolean; setShowPassword: (value: boolean) => void; error: string; signIn: (event: React.FormEvent<HTMLFormElement>) => void }) {
  return <main className="login-screen"><div className="login-left"><Link className="brand login-brand" href="/login"><span className="brand-mark"><OrbitMark size={22} /></span><span className="brand-copy"><strong>SharesOrbit</strong><small>BROKER CONSOLE</small></span></Link><div className="login-main"><div className="login-emblem"><span className="emblem-mark"><OrbitMark size={26} /></span><span>INVESTOR SERVICES</span></div><h1>Every instruction,<br /><span>in good hands.</span></h1><p className="login-description">A clear view of investor activity, designed to help you review and process instructions with confidence.</p><div className="login-points"><div><span><Check size={14} /></span><p><strong>Thoughtful review</strong><small>Keep every investor instruction in view.</small></p></div><div><span><Check size={14} /></span><p><strong>Clear audit trail</strong><small>Track each decision from submission onward.</small></p></div></div></div><span className="login-footer">© 2026 SharesOrbit · Broker console</span></div><div className="login-right"><div className="login-form-wrap"><div className="login-heading"><p className="eyebrow">BROKER ACCESS</p><h2>Welcome back</h2><p>Sign in to your broker console.</p></div><div className="access-note"><span className="access-note-icon"><ShieldCheck size={16} /></span><div><strong>Broker access</strong><p>Sign in with your broker account to review client instructions.</p></div></div><form className="login-form" onSubmit={signIn}><label htmlFor="email">Email address</label><div className="login-input-wrap"><span>@</span><input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" /></div><label htmlFor="password">Password</label><div className="login-input-wrap"><span><ShieldCheck size={16} /></span><input id="password" type={showPassword ? 'text' : 'password'} required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" /><button type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></div>{error && <p className="login-error" role="alert">{error}</p>}<button className="button-primary sign-in-button" type="submit">Sign in to console <ArrowRight size={17} /></button></form><div className="login-assurance"><ShieldCheck size={15} /><span>Broker review only. No exchange trades are placed here.</span></div></div></div></main>
}

function EmptyPage({ title, description }: { title: string; description: string }) { return <div className="panel empty-page"><span className="empty-icon"><Search size={20} /></span><h2>{title}</h2><p>{description}</p><Link className="button-secondary" href="/orders"><ArrowLeft size={15} />Back to orders</Link></div> }
function downloadCsv(orders: BrokerOrder[]) {
  const headers = ['Reference', 'Client', 'Email', 'Company', 'Symbol', 'Type', 'Units', 'Estimated price', 'Estimated total', 'Currency', 'Status', 'Submitted']
  const rows = orders.map((order) => [formatOrderRef(order.id), order.client_name, order.client_email, order.company_name, order.symbol, order.type, order.units, order.price, order.estimated_total, order.currency, order.status, order.created_at])
  const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'sharesorbit-instructions.csv'; anchor.click(); URL.revokeObjectURL(url)
}
