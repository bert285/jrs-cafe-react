import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiShoppingBag, FiTrendingUp, FiClock, FiCheckCircle } from 'react-icons/fi'
import { ordersService } from '../../services/orders'
import { useAuth } from '../../context/AuthContext'

const STATUS_BADGE = {
  Received:           'badge badge-received',
  Preparing:          'badge badge-preparing',
  'Ready for Pickup': 'badge badge-ready',
  Delivered:          'badge badge-delivered',
  Completed:          'badge badge-completed',
  Cancelled:          'badge badge-cancelled',
}

export default function StaffDashboard() {
  const { profile } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [todayRevenue, setTodayRevenue] = useState(0)

  useEffect(() => {
    loadData()
    const sub = ordersService.subscribeToOrders(() => loadData())
    return () => sub.unsubscribe?.()
  }, [])

  const loadData = async () => {
    const [all, rev] = await Promise.all([
      ordersService.getAll().catch(() => []),
      ordersService.getRevenueStats().catch(() => ({ today: 0 })),
    ])
    setOrders(all)
    setTodayRevenue(rev.today)
    setLoading(false)
  }

  const active    = orders.filter(o => ['Received','Preparing','Ready for Pickup'].includes(o.status))
  const completed = orders.filter(o => o.status === 'Completed')
  const today     = orders.filter(o => {
    const d = new Date(o.created_at)
    const now = new Date()
    return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem' }}>
          Welcome back, {profile?.full_name?.split(' ')[0] || 'Staff'} 👋
        </h1>
        <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: '.2rem' }}>
          {new Date().toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: "Today's Revenue", value: `₱${Number(todayRevenue).toFixed(2)}`, icon: FiTrendingUp, color: 'var(--gold)' },
          { label: 'Active Orders',   value: active.length,    icon: FiClock, color: 'var(--bronze)' },
          { label: "Today's Orders",  value: today.length,     icon: FiShoppingBag, color: 'var(--gold)' },
          { label: 'Completed',       value: completed.length, icon: FiCheckCircle, color: 'var(--bronze)' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card-warm" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.75rem' }}>
              <p style={{ fontSize: '.68rem', color: 'var(--text-muted)', letterSpacing: '.1em', textTransform: 'uppercase' }}>{label}</p>
              <Icon size={16} style={{ color }} />
            </div>
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', fontWeight: 600 }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Active orders */}
      <div className="card-warm" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem' }}>Active Orders</h3>
          <Link to="/staff/orders" style={{ fontSize: '.72rem', color: 'var(--bronze)', textDecoration: 'none' }}>View all →</Link>
        </div>

        {loading ? (
          <div style={{ padding: '2rem', display: 'flex', justifyContent: 'center' }}><div className="spinner" /></div>
        ) : active.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-faint)', fontSize: '.85rem' }}>No active orders.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.82rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(160,105,42,.12)' }}>
                  {['Order ID','Customer','Type','Amount','Status','Placed'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '.5rem .75rem', fontSize: '.62rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-faint)', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {active.map(order => (
                  <tr key={order.id} style={{ borderBottom: '1px solid rgba(160,105,42,.06)' }}>
                    <td style={{ padding: '.6rem .75rem', fontFamily: 'Cormorant Garamond, serif', color: 'var(--bronze)' }}>{order.order_number}</td>
                    <td style={{ padding: '.6rem .75rem', fontWeight: 500 }}>{order.customer_name}</td>
                    <td style={{ padding: '.6rem .75rem', color: 'var(--text-muted)' }}>{order.delivery_option}</td>
                    <td style={{ padding: '.6rem .75rem', fontFamily: 'Cormorant Garamond, serif', color: 'var(--bronze)' }}>₱{Number(order.total_amount).toFixed(2)}</td>
                    <td style={{ padding: '.6rem .75rem' }}><span className={STATUS_BADGE[order.status] || 'badge'}>{order.status}</span></td>
                    <td style={{ padding: '.6rem .75rem', color: 'var(--text-faint)', fontSize: '.72rem' }}>
                      {new Date(order.created_at).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
