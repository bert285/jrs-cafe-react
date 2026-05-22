import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiRefreshCw, FiEye } from 'react-icons/fi'
import { ordersService } from '../../services/orders'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = ['Received', 'Preparing', 'Ready for Pickup', 'Delivered', 'Completed', 'Cancelled']
const STATUS_BADGE = {
  Received:           'badge badge-received',
  Preparing:          'badge badge-preparing',
  'Ready for Pickup': 'badge badge-ready',
  Delivered:          'badge badge-delivered',
  Completed:          'badge badge-completed',
  Cancelled:          'badge badge-cancelled',
}
const FILTERS = ['All', 'Active', 'Completed', 'Cancelled']

export default function AdminOrdersPage() {
  const { profile } = useAuth()
  const isAdmin = profile?.role === 'admin'
  const basePath = isAdmin ? '/admin' : '/staff'
  const [orders, setOrders]   = useState([])
  const [filter, setFilter]   = useState('All')
  const [search, setSearch]   = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOrders()
    ordersService.markAllRead().catch(() => {})

    // Realtime subscription
    const sub = ordersService.subscribeToOrders(() => loadOrders())
    return () => sub.unsubscribe?.()
  }, [])

  const loadOrders = async () => {
    setLoading(true)
    const data = await ordersService.getAll().catch(() => [])
    setOrders(data)
    setLoading(false)
  }

  const handleStatusChange = async (id, status) => {
    try {
      await ordersService.updateStatus(id, status)
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o))
      toast.success('Status updated')
    } catch {
      toast.error('Failed to update status.')
    }
  }

  const filtered = orders.filter(o => {
    const fMatch =
      filter === 'All' ||
      (filter === 'Active'    && ['Received','Preparing','Ready for Pickup','Delivered'].includes(o.status)) ||
      (filter === 'Completed' && o.status === 'Completed') ||
      (filter === 'Cancelled' && o.status === 'Cancelled')
    const sMatch = !search ||
      o.order_number?.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_name?.toLowerCase().includes(search.toLowerCase())
    return fMatch && sMatch
  })

  const counts = {
    All:       orders.length,
    Active:    orders.filter(o => ['Received','Preparing','Ready for Pickup','Delivered'].includes(o.status)).length,
    Completed: orders.filter(o => o.status === 'Completed').length,
    Cancelled: orders.filter(o => o.status === 'Cancelled').length,
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', flexWrap: 'wrap' }}>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem' }}>Orders</h1>
          {isAdmin && <span style={{ fontSize: '.65rem', letterSpacing: '.1em', textTransform: 'uppercase', background: 'rgba(59,130,246,.1)', color: '#1d4ed8', padding: '.2rem .6rem', borderRadius: 12 }}>View Only — Staff manage status</span>}
        </div>
        <button onClick={loadOrders} style={{ display: 'flex', alignItems: 'center', gap: '.4rem', padding: '.5rem 1rem', background: 'transparent', border: '1px solid rgba(160,105,42,.25)', cursor: 'pointer', fontSize: '.72rem', color: 'var(--text-muted)', letterSpacing: '.1em' }}>
          <FiRefreshCw size={13} /> Refresh
        </button>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '.4rem .9rem', fontSize: '.7rem', letterSpacing: '.1em', textTransform: 'uppercase',
            border: '1px solid',
            borderColor: filter === f ? 'var(--gold)' : 'rgba(160,105,42,.2)',
            background: filter === f ? 'var(--gold)' : 'transparent',
            color: filter === f ? 'var(--ink)' : 'var(--text-muted)',
            cursor: 'pointer', transition: 'all .2s',
          }}>
            {f} <span style={{ opacity: .7 }}>({counts[f]})</span>
          </button>
        ))}
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search order ID or name…"
          className="input-warm"
          style={{ marginLeft: 'auto', width: 220, padding: '.4rem .75rem', fontSize: '.78rem' }}
        />
      </div>

      <div className="card-warm" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '4rem', display: 'flex', justifyContent: 'center' }}>
            <div className="spinner" />
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.82rem' }}>
              <thead>
                <tr style={{ background: 'rgba(160,105,42,.04)', borderBottom: '1px solid rgba(160,105,42,.12)' }}>
                  {['Order ID','Customer','Type','Payment','Amount','Status','Date','Actions'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '.75rem 1rem', fontSize: '.62rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-faint)', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(order => (
                  <tr key={order.id} style={{ borderBottom: '1px solid rgba(160,105,42,.06)', transition: 'background .15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(201,168,76,.03)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '.7rem 1rem' }}>
                      <span style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--bronze)', fontWeight: 600 }}>{order.order_number}</span>
                    </td>
                    <td style={{ padding: '.7rem 1rem', fontWeight: 500 }}>{order.customer_name}</td>
                    <td style={{ padding: '.7rem 1rem', color: 'var(--text-muted)' }}>{order.delivery_option}</td>
                    <td style={{ padding: '.7rem 1rem', color: 'var(--text-muted)' }}>{order.payment_method}</td>
                    <td style={{ padding: '.7rem 1rem', fontFamily: 'Cormorant Garamond, serif', color: 'var(--bronze)' }}>₱{Number(order.total_amount).toFixed(2)}</td>
                    <td style={{ padding: '.7rem 1rem' }}>
                      <select
                        value={order.status}
                        onChange={e => !isAdmin && handleStatusChange(order.id, e.target.value)}
                        disabled={isAdmin}
                        title={isAdmin ? 'Only staff can update order status' : ''}
                        style={{
                          padding: '.25rem .5rem', fontSize: '.72rem',
                          border: '1px solid rgba(160,105,42,.2)',
                          background: 'transparent',
                          fontFamily: 'Jost, sans-serif',
                          cursor: isAdmin ? 'not-allowed' : 'pointer',
                          color: 'var(--text-body)',
                          opacity: isAdmin ? .7 : 1,
                        }}
                      >
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '.7rem 1rem', color: 'var(--text-faint)', fontSize: '.72rem' }}>
                      {new Date(order.created_at).toLocaleDateString('en-PH')}
                    </td>
                    <td style={{ padding: '.7rem 1rem' }}>
                      <Link to={`${basePath}/orders/${order.id}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '.3rem', color: 'var(--bronze)', textDecoration: 'none', fontSize: '.72rem' }}>
                        <FiEye size={13} /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-faint)', fontSize: '.85rem' }}>No orders found.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
