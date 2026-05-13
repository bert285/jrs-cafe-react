import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { FiCheckCircle, FiCopy } from 'react-icons/fi'
import { ordersService } from '../../services/orders'
import toast from 'react-hot-toast'

export default function OrderSuccessPage() {
  const [params] = useSearchParams()
  const orderNumber = params.get('order_id')
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (orderNumber) {
      ordersService.track(orderNumber).then(setOrder).catch(() => {}).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [orderNumber])

  const copyOrderId = () => {
    navigator.clipboard.writeText(orderNumber)
    toast.success('Order ID copied!')
  }

  return (
    <div className="page-enter" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.5rem' }}>
      <div style={{ maxWidth: 500, width: '100%', textAlign: 'center' }}>
        {/* Success Icon */}
        <div style={{
          width: 80, height: 80,
          borderRadius: '50%',
          background: 'rgba(201,168,76,.15)',
          border: '2px solid var(--gold)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1.5rem',
        }}>
          <FiCheckCircle size={36} style={{ color: 'var(--gold)' }} />
        </div>

        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.5rem', fontWeight: 400, marginBottom: '.75rem' }}>
          Order Placed!
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: 1.7 }}>
          Thank you for your order. We've received it and will start preparing it shortly.
        </p>

        {/* Order Number */}
        {orderNumber && (
          <div className="card-warm" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <p style={{ fontSize: '.68rem', letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.5rem' }}>
              Your Order ID
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.75rem' }}>
              <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', fontWeight: 600, color: 'var(--bronze)', letterSpacing: '.05em' }}>
                {orderNumber}
              </span>
              <button onClick={copyOrderId}
                style={{ background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', padding: 4 }}
                title="Copy Order ID">
                <FiCopy size={16} />
              </button>
            </div>
            <p style={{ fontSize: '.74rem', color: 'var(--text-faint)', marginTop: '.5rem' }}>
              Save this to track your order
            </p>
          </div>
        )}

        {/* Order summary */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem' }}><div className="spinner" /></div>
        ) : order ? (
          <div className="card-warm" style={{ padding: '1.25rem', marginBottom: '2rem', textAlign: 'left' }}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', marginBottom: '1rem' }}>Order Summary</h3>
            {order.order_items?.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '.4rem 0', borderBottom: '1px solid rgba(160,105,42,.1)', fontSize: '.82rem' }}>
                <span>{item.product_name} × {item.quantity}</span>
                <span style={{ color: 'var(--bronze)' }}>₱{Number(item.subtotal).toFixed(2)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '.75rem', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontWeight: 600 }}>
              <span>Total</span>
              <span style={{ color: 'var(--bronze)' }}>₱{Number(order.total_amount).toFixed(2)}</span>
            </div>
          </div>
        ) : null}

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to={`/track?order_id=${orderNumber}`}>
            <button className="btn-gold">Track My Order</button>
          </Link>
          <Link to="/menu">
            <button className="btn-outline">Back to Menu</button>
          </Link>
        </div>
      </div>
    </div>
  )
}
