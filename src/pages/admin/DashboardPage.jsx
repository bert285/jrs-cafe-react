import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { FiShoppingBag, FiPackage, FiUsers, FiCalendar, FiToggleLeft, FiToggleRight, FiTrendingUp } from 'react-icons/fi'
import { ordersService } from '../../services/orders'
import { productsService } from '../../services/products'
import { staffService, settingsService } from '../../services/api'
import toast from 'react-hot-toast'

const STATUS_BADGE = {
  Received:         'badge badge-received',
  Preparing:        'badge badge-preparing',
  'Ready for Pickup':'badge badge-ready',
  Delivered:        'badge badge-delivered',
  Completed:        'badge badge-completed',
  Cancelled:        'badge badge-cancelled',
}

export default function DashboardPage() {
  const [stats, setStats]       = useState({ products: 0, staff: 0, pendingOrders: 0, completedOrders: 0, cancelledOrders: 0 })
  const [revenue, setRevenue]   = useState({ today: 0, week: 0, month: 0 })
  const [recentOrders, setRecentOrders] = useState([])
  const [dailyRevenue, setDailyRevenue] = useState([])
  const [topProducts, setTopProducts]   = useState([])
  const [cafeOpen, setCafeOpen] = useState(true)
  const [togglingCafe, setTogglingCafe] = useState(false)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [orders, products, staff, revenue, daily, cafeStatus] = await Promise.all([
        ordersService.getAll().catch(() => []),
        productsService.getAll().catch(() => []),
        staffService.getAll().catch(() => []),
        ordersService.getRevenueStats().catch(() => ({ today: 0, week: 0, month: 0 })),
        ordersService.getDailyRevenue().catch(() => []),
        settingsService.getCafeStatus().catch(() => true),
      ])

      const pending   = orders.filter(o => ['Received','Preparing','Ready for Pickup','Delivered'].includes(o.status)).length
      const completed = orders.filter(o => o.status === 'Completed').length
      const cancelled = orders.filter(o => o.status === 'Cancelled').length

      setStats({ products: products.length, staff: staff.length, pendingOrders: pending, completedOrders: completed, cancelledOrders: cancelled })
      setRevenue(revenue)
      setRecentOrders(orders.slice(0, 10))
      setDailyRevenue(daily.map(d => ({ day: d.day.slice(5), revenue: Number(d.revenue) })))
      setCafeOpen(cafeStatus)

      // Top products from order_items
      const productMap = {}
      orders.forEach(order => {
        order.order_items?.forEach(item => {
          if (!productMap[item.product_name]) productMap[item.product_name] = { name: item.product_name, sold: 0 }
          productMap[item.product_name].sold += item.quantity
        })
      })
      setTopProducts(Object.values(productMap).sort((a,b) => b.sold - a.sold).slice(0,5))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const toggleCafe = async () => {
    setTogglingCafe(true)
    try {
      await settingsService.setCafeStatus(!cafeOpen)
      setCafeOpen(!cafeOpen)
      toast.success(`Cafe is now ${!cafeOpen ? 'Open' : 'Closed'}`)
    } catch {
      toast.error('Failed to update cafe status.')
    } finally {
      setTogglingCafe(false)
    }
  }

  const fmt = (n) => `₱${Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`

  const PIE_COLORS = ['#c9a84c','#a0692a','#3a2210','#e2c97e']

  const pieData = [
    { name: 'Pending',   value: stats.pendingOrders },
    { name: 'Completed', value: stats.completedOrders },
    { name: 'Cancelled', value: stats.cancelledOrders },
  ].filter(d => d.value > 0)

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
      <div className="spinner" />
    </div>
  )

  return (
    <div>
      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', fontWeight: 600 }}>Dashboard</h1>
          <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: '.2rem' }}>
            {new Date().toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Cafe toggle */}
        <button
          onClick={toggleCafe}
          disabled={togglingCafe}
          style={{
            display: 'flex', alignItems: 'center', gap: '.6rem',
            padding: '.6rem 1.25rem',
            background: cafeOpen ? 'rgba(34,197,94,.1)' : 'rgba(239,68,68,.1)',
            border: `1px solid ${cafeOpen ? 'rgba(34,197,94,.3)' : 'rgba(239,68,68,.3)'}`,
            color: cafeOpen ? '#166534' : '#b91c1c',
            cursor: 'pointer', fontSize: '.78rem',
            fontFamily: 'Jost, sans-serif',
            letterSpacing: '.08em',
            transition: 'all .2s',
          }}
        >
          {cafeOpen ? <FiToggleRight size={20} /> : <FiToggleLeft size={20} />}
          Cafe is {cafeOpen ? 'Open' : 'Closed'}
        </button>
      </div>

      {/* ── STATS CARDS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: "Today's Revenue", value: fmt(revenue.today), icon: FiTrendingUp, color: '#c9a84c' },
          { label: 'This Week',       value: fmt(revenue.week),  icon: FiTrendingUp, color: '#a0692a' },
          { label: 'Active Orders',   value: stats.pendingOrders, icon: FiShoppingBag, color: '#c9a84c' },
          { label: 'Products',        value: stats.products,      icon: FiPackage, color: '#a0692a' },
          { label: 'Staff',           value: stats.staff,         icon: FiUsers, color: '#c9a84c' },
          { label: 'Completed',       value: stats.completedOrders, icon: FiCalendar, color: '#a0692a' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card-warm" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '.75rem' }}>
              <p style={{ fontSize: '.68rem', color: 'var(--text-muted)', letterSpacing: '.1em', textTransform: 'uppercase' }}>{label}</p>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={15} style={{ color }} />
              </div>
            </div>
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', fontWeight: 600, color: 'var(--text-body)', lineHeight: 1 }}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* ── CHARTS ROW ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>

        {/* Revenue area chart */}
        <div className="card-warm" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', marginBottom: '1.25rem' }}>Revenue — Last 7 Days</h3>
          {dailyRevenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={dailyRevenue}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c9a84c" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#c9a84c" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(160,105,42,.12)" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#7a6248' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#7a6248' }} axisLine={false} tickLine={false} tickFormatter={v => `₱${v}`} />
                <Tooltip formatter={v => [`₱${Number(v).toFixed(2)}`, 'Revenue']} contentStyle={{ fontSize: 12, border: '1px solid rgba(160,105,42,.2)', background: '#fdfaf4' }} />
                <Area type="monotone" dataKey="revenue" stroke="#c9a84c" strokeWidth={2} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-faint)', fontSize: '.82rem' }}>
              No revenue data yet
            </div>
          )}
        </div>

        {/* Order breakdown pie */}
        <div className="card-warm" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', marginBottom: '1.25rem' }}>Order Breakdown</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 12, border: '1px solid rgba(160,105,42,.2)', background: '#fdfaf4' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-faint)', fontSize: '.82rem' }}>
              No orders yet
            </div>
          )}
        </div>
      </div>

      {/* ── BOTTOM ROW ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>

        {/* Recent orders */}
        <div className="card-warm" style={{ padding: '1.5rem', gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem' }}>Recent Orders</h3>
            <Link to="/admin/orders" style={{ fontSize: '.72rem', color: 'var(--bronze)', textDecoration: 'none', letterSpacing: '.1em' }}>View all →</Link>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.8rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(160,105,42,.12)' }}>
                  {['Order ID','Customer','Type','Amount','Status','Date'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '.5rem .75rem', fontSize: '.65rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--text-faint)', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order.id} style={{ borderBottom: '1px solid rgba(160,105,42,.06)' }}>
                    <td style={{ padding: '.6rem .75rem' }}>
                      <Link to={`/admin/orders/${order.id}`} style={{ color: 'var(--bronze)', textDecoration: 'none', fontFamily: 'Cormorant Garamond, serif' }}>
                        {order.order_number}
                      </Link>
                    </td>
                    <td style={{ padding: '.6rem .75rem' }}>{order.customer_name}</td>
                    <td style={{ padding: '.6rem .75rem', color: 'var(--text-muted)' }}>{order.delivery_option}</td>
                    <td style={{ padding: '.6rem .75rem', fontFamily: 'Cormorant Garamond, serif', color: 'var(--bronze)' }}>₱{Number(order.total_amount).toFixed(2)}</td>
                    <td style={{ padding: '.6rem .75rem' }}>
                      <span className={STATUS_BADGE[order.status] || 'badge'}>{order.status}</span>
                    </td>
                    <td style={{ padding: '.6rem .75rem', color: 'var(--text-faint)', fontSize: '.72rem' }}>
                      {new Date(order.created_at).toLocaleDateString('en-PH')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {recentOrders.length === 0 && (
              <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-faint)', fontSize: '.82rem' }}>No orders yet.</p>
            )}
          </div>
        </div>

        {/* Top products */}
        {topProducts.length > 0 && (
          <div className="card-warm" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', marginBottom: '1.25rem' }}>Top Selling</h3>
            {topProducts.map((p, i) => (
              <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '.6rem 0', borderBottom: i < topProducts.length - 1 ? '1px solid rgba(160,105,42,.08)' : 'none' }}>
                <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--gold)', color: 'var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.65rem', fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                <span style={{ flex: 1, fontSize: '.83rem' }}>{p.name}</span>
                <span style={{ fontSize: '.78rem', color: 'var(--bronze)', fontFamily: 'Cormorant Garamond, serif' }}>{p.sold} sold</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
