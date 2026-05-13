import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { FiArrowLeft, FiPrinter } from 'react-icons/fi'
import { ordersService } from '../../services/orders'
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

export default function AdminOrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    ordersService.getById(id)
      .then(setOrder)
      .catch(() => { toast.error('Order not found'); navigate('/admin/orders') })
      .finally(() => setLoading(false))
  }, [id])

  const handleStatusChange = async (status) => {
    setUpdating(true)
    try {
      const updated = await ordersService.updateStatus(id, status)
      setOrder(prev => ({ ...prev, status: updated.status, updated_at: updated.updated_at }))
      toast.success('Status updated')
    } catch {
      toast.error('Failed to update status.')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
      <div className="spinner" />
    </div>
  )
  if (!order) return null

  return (
    <div>
      {/* Back */}
      <button onClick={() => navigate('/admin/orders')}
        style={{ display: 'flex', alignItems: 'center', gap: '.4rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginBottom: '1.5rem', fontSize: '.8rem', padding: 0 }}>
        <FiArrowLeft size={14} /> Back to Orders
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem' }}>Order Details</h1>
          <p style={{ fontSize: '.82rem', color: 'var(--bronze)', fontFamily: 'Cormorant Garamond, serif', marginTop: '.2rem' }}>{order.order_number}</p>
        </div>
        <button onClick={() => window.print()}
          style={{ display: 'flex', alignItems: 'center', gap: '.4rem', padding: '.5rem 1rem', background: 'transparent', border: '1px solid rgba(160,105,42,.25)', cursor: 'pointer', fontSize: '.72rem', color: 'var(--text-muted)', letterSpacing: '.1em' }}>
          <FiPrinter size={13} /> Print Receipt
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>

        {/* Customer Info */}
        <div className="card-warm" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.15rem', marginBottom: '1.25rem', paddingBottom: '.75rem', borderBottom: '1px solid rgba(160,105,42,.12)' }}>
            Customer Information
          </h3>
          {[
            ['Name',    order.customer_name],
            ['Contact', order.contact_number],
            ['Type',    order.delivery_option],
            ['Payment', order.payment_method],
            ...(order.address ? [['Address', order.address]] : []),
            ...(order.special_request ? [['Special Request', order.special_request]] : []),
            ['Placed',  new Date(order.created_at).toLocaleString('en-PH')],
            ...(order.updated_at ? [['Updated', new Date(order.updated_at).toLocaleString('en-PH')]] : []),
          ].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '.4rem 0', fontSize: '.82rem', borderBottom: '1px solid rgba(160,105,42,.06)', gap: '1rem' }}>
              <span style={{ color: 'var(--text-faint)', flexShrink: 0 }}>{label}</span>
              <span style={{ color: 'var(--text-body)', textAlign: 'right' }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Status + Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Status control */}
          <div className="card-warm" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.15rem', marginBottom: '1.25rem', paddingBottom: '.75rem', borderBottom: '1px solid rgba(160,105,42,.12)' }}>
              Order Status
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              <span className={STATUS_BADGE[order.status] || 'badge'} style={{ padding: '.35rem .9rem', fontSize: '.75rem' }}>
                {order.status}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
              {STATUS_OPTIONS.map(s => (
                <button key={s}
                  onClick={() => handleStatusChange(s)}
                  disabled={updating || order.status === s}
                  style={{
                    padding: '.35rem .8rem', fontSize: '.68rem', letterSpacing: '.08em',
                    border: '1px solid',
                    borderColor: order.status === s ? 'var(--gold)' : 'rgba(160,105,42,.2)',
                    background: order.status === s ? 'rgba(201,168,76,.12)' : 'transparent',
                    color: order.status === s ? 'var(--bronze)' : 'var(--text-muted)',
                    cursor: (updating || order.status === s) ? 'default' : 'pointer',
                    opacity: updating ? .6 : 1,
                    transition: 'all .2s',
                  }}
                >{s}</button>
              ))}
            </div>
          </div>

          {/* Order items */}
          <div className="card-warm" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.15rem', marginBottom: '1.25rem', paddingBottom: '.75rem', borderBottom: '1px solid rgba(160,105,42,.12)' }}>
              Items Ordered
            </h3>
            {order.order_items?.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '.5rem 0', borderBottom: '1px solid rgba(160,105,42,.06)', fontSize: '.84rem', gap: '1rem' }}>
                <div>
                  <p style={{ fontWeight: 500 }}>{item.product_name}</p>
                  <p style={{ fontSize: '.72rem', color: 'var(--text-faint)' }}>₱{Number(item.price).toFixed(2)} × {item.quantity}</p>
                </div>
                <span style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--bronze)', fontWeight: 600, fontSize: '1rem' }}>
                  ₱{Number(item.subtotal).toFixed(2)}
                </span>
              </div>
            ))}

            {/* Totals */}
            <div style={{ marginTop: '.75rem', paddingTop: '.75rem', borderTop: '1px solid rgba(160,105,42,.12)' }}>
              {[
                ['Subtotal', order.subtotal],
                ...(order.delivery_fee > 0 ? [['Delivery Fee', order.delivery_fee]] : []),
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.8rem', color: 'var(--text-muted)', padding: '.25rem 0' }}>
                  <span>{label}</span>
                  <span>₱{Number(val).toFixed(2)}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '.5rem', borderTop: '1px solid rgba(160,105,42,.1)', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.15rem', fontWeight: 600, marginTop: '.25rem' }}>
                <span>Total</span>
                <span style={{ color: 'var(--bronze)' }}>₱{Number(order.total_amount).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
