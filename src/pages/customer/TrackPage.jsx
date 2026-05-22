import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FiSearch } from 'react-icons/fi'
import { ordersService } from '../../services/orders'

const STATUS_STEPS = ['Received', 'Preparing', 'Ready for Pickup', 'Delivered', 'Completed']
const STATUS_INFO = {
  Received:         { icon: '📝', label: 'Order Received',    desc: 'Your order has been received and is awaiting confirmation.' },
  Preparing:        { icon: '👨‍🍳', label: 'Preparing',        desc: 'Our team is preparing your order with care.' },
  'Ready for Pickup': { icon: '✅', label: 'Ready for Pickup', desc: 'Your order is ready! Head over to pick it up.' },
  Delivered:        { icon: '🚗', label: 'On the Way',        desc: 'Your order is on its way to you.' },
  Completed:        { icon: '🎉', label: 'Completed',         desc: 'Your order has been completed. Thank you!' },
  Cancelled:        { icon: '❌', label: 'Cancelled',         desc: 'This order has been cancelled.' },
}

function useIsMobile() {
  const [m, setM] = useState(window.innerWidth <= 768)
  useEffect(() => {
    const fn = () => setM(window.innerWidth <= 768)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return m
}

export default function TrackPage() {
  const isMobile = useIsMobile()
  const [params, setParams] = useSearchParams()
  const [inputId, setInputId] = useState(params.get('order_id') || '')
  const [order, setOrder]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  useEffect(() => {
    const id = params.get('order_id')
    if (id) trackOrder(id)
  }, [])

  const trackOrder = async (id) => {
    if (!id) return
    setLoading(true); setError(''); setOrder(null)
    try {
      const data = await ordersService.track(id)
      setOrder(data)
    } catch {
      setError('Order not found. Please check your Order ID.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setParams({ order_id: inputId })
    trackOrder(inputId.trim())
  }

  const currentIndex = order ? STATUS_STEPS.indexOf(order.status) : -1
  const isCancelled  = order?.status === 'Cancelled'

  return (
    <div className="page-enter" style={{ minHeight: '80vh' }}>
      {/* Header */}
      <section style={{
        background: 'linear-gradient(160deg, var(--ink), var(--umber))',
        padding: isMobile ? '3.5rem 1rem 2rem' : '5rem 1.5rem 3rem',
        textAlign: 'center',
      }}>
        <p style={{ fontSize: '.65rem', letterSpacing: '.3em', color: 'var(--bronze)', textTransform: 'uppercase', marginBottom: '.75rem' }}>Order Tracking</p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 300, color: 'var(--warm-white)' }}>
          Track Your Order
        </h1>
      </section>

      <div style={{ maxWidth: 640, margin: '0 auto', padding: isMobile ? '1.5rem .9rem' : '2.5rem 1.5rem' }}>
        {/* Search form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '.75rem', marginBottom: '2rem' }}>
          <input
            value={inputId}
            onChange={e => setInputId(e.target.value)}
            className="input-warm"
            placeholder="Enter your Order ID (e.g. JRS-12345678)"
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn-gold" disabled={loading}>
            <FiSearch size={16} />
            {loading ? 'Searching…' : 'Track'}
          </button>
        </form>

        {error && (
          <div style={{ background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', padding: '1rem', marginBottom: '1.5rem', fontSize: '.85rem', color: '#b91c1c' }}>
            {error}
          </div>
        )}

        {order && (
          <div>
            {/* Order header */}
            <div className="card-warm" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '.75rem' }}>
                <div>
                  <p style={{ fontSize: '.65rem', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: '.25rem' }}>Order ID</p>
                  <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', fontWeight: 600, color: 'var(--bronze)' }}>{order.order_number}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '.65rem', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: '.25rem' }}>Customer</p>
                  <p style={{ fontSize: '.9rem', fontWeight: 500 }}>{order.customer_name}</p>
                </div>
              </div>
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(160,105,42,.1)', display: 'flex', gap: '2rem', flexWrap: 'wrap', fontSize: '.78rem', color: 'var(--text-muted)' }}>
                <span>📦 {order.delivery_option}</span>
                <span>💳 {order.payment_method}</span>
                <span>🕐 {new Date(order.created_at).toLocaleString('en-PH')}</span>
              </div>
            </div>

            {/* Status timeline */}
            {!isCancelled ? (
              <div className="card-warm" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', marginBottom: '1.5rem' }}>Order Status</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                  {STATUS_STEPS.map((step, idx) => {
                    const isDone   = idx < currentIndex
                    const isActive = idx === currentIndex
                    const info     = STATUS_INFO[step]
                    return (
                      <div key={step} style={{ display: 'flex', gap: '1rem', paddingBottom: idx < STATUS_STEPS.length - 1 ? '1.25rem' : 0 }}>
                        {/* Timeline dot */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div style={{
                            width: 36, height: 36, borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '.9rem', flexShrink: 0,
                            background: isActive ? 'var(--gold)' : isDone ? 'var(--umber)' : 'rgba(201,168,76,.1)',
                            color: isActive ? 'var(--ink)' : isDone ? 'var(--gold)' : 'var(--text-faint)',
                            transition: 'all .3s',
                            border: isActive ? '2px solid var(--gold)' : '2px solid transparent',
                            boxShadow: isActive ? '0 0 12px rgba(201,168,76,.4)' : 'none',
                          }}>
                            {isDone ? '✓' : info.icon}
                          </div>
                          {idx < STATUS_STEPS.length - 1 && (
                            <div style={{ width: 2, flex: 1, minHeight: 20, background: isDone ? 'var(--bronze)' : 'rgba(160,105,42,.15)', margin: '4px 0' }} />
                          )}
                        </div>
                        {/* Step content */}
                        <div style={{ paddingTop: '.4rem', flex: 1 }}>
                          <p style={{ fontSize: '.88rem', fontWeight: isActive ? 600 : 400, color: isActive ? 'var(--text-body)' : isDone ? 'var(--text-muted)' : 'var(--text-faint)' }}>
                            {info.label}
                          </p>
                          {isActive && (
                            <p style={{ fontSize: '.76rem', color: 'var(--text-muted)', marginTop: '.2rem', lineHeight: 1.5 }}>{info.desc}</p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div style={{ background: 'rgba(239,68,68,.06)', border: '1px solid rgba(239,68,68,.15)', padding: '1.25rem', marginBottom: '1.5rem', fontSize: '.85rem', color: '#b91c1c' }}>
                ❌ This order has been cancelled.
              </div>
            )}

            {/* Order items */}
            {order.order_items?.length > 0 && (
              <div className="card-warm" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', marginBottom: '1rem' }}>Items Ordered</h3>
                {order.order_items.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '.5rem 0', borderBottom: '1px solid rgba(160,105,42,.08)', fontSize: '.84rem' }}>
                    <span>{item.product_name} × {item.quantity}</span>
                    <span style={{ color: 'var(--bronze)' }}>₱{Number(item.subtotal).toFixed(2)}</span>
                  </div>
                ))}
                {order.delivery_fee > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '.5rem 0', fontSize: '.84rem', color: 'var(--text-muted)' }}>
                    <span>Delivery Fee</span>
                    <span>₱{Number(order.delivery_fee).toFixed(2)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '.75rem', borderTop: '1px solid rgba(160,105,42,.12)', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.15rem', fontWeight: 600 }}>
                  <span>Total</span>
                  <span style={{ color: 'var(--bronze)' }}>₱{Number(order.total_amount).toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
