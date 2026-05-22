import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag } from 'react-icons/fi'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { ordersService } from '../../services/orders'
import { settingsService } from '../../services/api'
import toast from 'react-hot-toast'

const DELIVERY_FEE = 50
const ORDER_STATUSES = ['Received', 'Preparing', 'Ready for Pickup', 'Delivered', 'Completed']

function useIsMobile() {
  const [m, setM] = useState(window.innerWidth <= 768)
  useEffect(() => {
    const fn = () => setM(window.innerWidth <= 768)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return m
}

export default function OrderPage() {
  const isMobile = useIsMobile()
  const { items, total, updateQty, removeItem, clearCart } = useCart()
  const { user } = useAuth()
  const [cafeOpen, setCafeOpen] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const [form, setForm] = useState({
    customer_name: '',
    contact_number: '',
    delivery_option: 'Pickup',
    payment_method: 'Cash',
    address: '',
    special_request: '',
  })

  useEffect(() => {
    settingsService.getCafeStatus().then(setCafeOpen).catch(() => {})
  }, [])

  const deliveryFee = form.delivery_option === 'Delivery' ? DELIVERY_FEE : 0
  const grandTotal  = total + deliveryFee

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleCheckout = async (e) => {
    e.preventDefault()
    if (!cafeOpen) { toast.error('The cafe is currently closed.'); return }
    if (items.length === 0) { toast.error('Your cart is empty.'); return }
    if (!form.customer_name || !form.contact_number || !form.payment_method) {
      toast.error('Please fill in all required fields.'); return
    }
    if (!/^[0-9]{11}$/.test(form.contact_number)) {
      toast.error('Contact number must be 11 digits (e.g. 09XXXXXXXXX).'); return
    }
    if (form.delivery_option === 'Delivery' && !form.address) {
      toast.error('Please provide a delivery address.'); return
    }

    setSubmitting(true)
    try {
      // Build order number
      const orderNumber = 'JRS-' + Date.now().toString().slice(-8)

      const orderData = {
        order_number:    orderNumber,
        customer_name:   form.customer_name,
        contact_number:  form.contact_number,
        delivery_option: form.delivery_option,
        payment_method:  form.payment_method,
        address:         form.address || null,
        special_request: form.special_request || null,
        subtotal:        total,
        delivery_fee:    deliveryFee,
        total_amount:    grandTotal,
        status:          'Received',
        user_id:         user?.id ?? null,
        is_read:         false,
      }

      const order = await ordersService.create(orderData, items)
      clearCart()
      navigate(`/order/success?order_id=${order.order_number}`)
    } catch (err) {
      console.error(err)
      toast.error(err.message || 'Failed to place order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-enter" style={{ minHeight: '80vh' }}>
      {/* Header */}
      <section style={{
        background: 'linear-gradient(160deg, var(--ink), var(--umber))',
        padding: isMobile ? '3.5rem 1rem 2rem' : '5rem 1.5rem 3rem',
        textAlign: 'center',
      }}>
        <p style={{ fontSize: '.65rem', letterSpacing: '.3em', color: 'var(--bronze)', textTransform: 'uppercase', marginBottom: '.75rem' }}>Online Ordering</p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 300, color: 'var(--warm-white)' }}>
          Your Order
        </h1>
      </section>

      {!cafeOpen && (
        <div style={{ background: 'var(--umber)', color: 'var(--gold-light)', textAlign: 'center', padding: '.75rem', fontSize: '.78rem', letterSpacing: '.1em' }}>
          We're currently closed — orders are paused.
        </div>
      )}

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: isMobile ? '1.25rem .9rem' : '2.5rem 1.5rem', display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(320px, 1fr))', gap: isMobile ? '1.25rem' : '2rem' }}>

          {/* ── CART ── */}
          <div>
            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', marginBottom: '1.25rem' }}>
              Cart {items.length > 0 && <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>({items.length} items)</span>}
            </h2>

            {items.length === 0 ? (
              <div className="card-warm" style={{ padding: '3rem', textAlign: 'center' }}>
                <FiShoppingBag size={40} style={{ color: 'var(--text-faint)', marginBottom: '1rem' }} />
                <p style={{ color: 'var(--text-muted)' }}>Your cart is empty.</p>
                <a href="/menu" style={{ display: 'inline-block', marginTop: '1rem', color: 'var(--bronze)', fontSize: '.82rem' }}>
                  Browse the Menu →
                </a>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
                {items.map(item => (
                  <div key={item.id} className="card-warm" style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.05rem', fontWeight: 600 }}>{item.name}</p>
                      <p style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>₱{Number(item.price).toFixed(2)} each</p>
                    </div>
                    {/* Qty controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                      <button onClick={() => updateQty(item.id, item.quantity - 1)}
                        style={{ width: 28, height: 28, border: '1px solid rgba(160,105,42,.3)', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FiMinus size={12} />
                      </button>
                      <span style={{ minWidth: 24, textAlign: 'center', fontSize: '.88rem', fontWeight: 500 }}>{item.quantity}</span>
                      <button onClick={() => updateQty(item.id, item.quantity + 1)}
                        style={{ width: 28, height: 28, border: '1px solid rgba(160,105,42,.3)', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FiPlus size={12} />
                      </button>
                    </div>
                    <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', color: 'var(--bronze)', minWidth: 70, textAlign: 'right' }}>
                      ₱{(item.price * item.quantity).toFixed(2)}
                    </span>
                    <button onClick={() => removeItem(item.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', padding: 4 }}>
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                ))}

                {/* Totals */}
                <div className="card-warm" style={{ padding: '1rem 1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.5rem', fontSize: '.85rem', color: 'var(--text-muted)' }}>
                    <span>Subtotal</span>
                    <span>₱{total.toFixed(2)}</span>
                  </div>
                  {deliveryFee > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.5rem', fontSize: '.85rem', color: 'var(--text-muted)' }}>
                      <span>Delivery Fee</span>
                      <span>₱{deliveryFee.toFixed(2)}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '.75rem', borderTop: '1px solid rgba(160,105,42,.15)' }}>
                    <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.15rem', fontWeight: 600 }}>Total</span>
                    <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.25rem', color: 'var(--bronze)', fontWeight: 600 }}>
                      ₱{grandTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── CHECKOUT FORM ── */}
          <div>
            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', marginBottom: '1.25rem' }}>
              Checkout Details
            </h2>

            <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>
                  Full Name *
                </label>
                <input name="customer_name" value={form.customer_name} onChange={handleChange}
                  className="input-warm" placeholder="Your full name" required />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>
                  Contact Number *
                </label>
                <input name="contact_number" value={form.contact_number} onChange={handleChange}
                  className="input-warm" placeholder="09XXXXXXXXX" maxLength={11} required />
              </div>

              {/* Delivery option */}
              <div>
                <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>
                  Order Type *
                </label>
                <div style={{ display: 'flex', gap: '.75rem' }}>
                  {['Pickup', 'Delivery'].map(opt => (
                    <label key={opt} style={{
                      flex: 1, padding: '.75rem', border: '1px solid',
                      borderColor: form.delivery_option === opt ? 'var(--gold)' : 'rgba(160,105,42,.2)',
                      background: form.delivery_option === opt ? 'rgba(201,168,76,.08)' : 'transparent',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '.5rem',
                      fontSize: '.82rem', transition: 'all .2s',
                    }}>
                      <input type="radio" name="delivery_option" value={opt}
                        checked={form.delivery_option === opt} onChange={handleChange}
                        style={{ accentColor: 'var(--gold)' }} />
                      {opt}
                    </label>
                  ))}
                </div>
              </div>

              {form.delivery_option === 'Delivery' && (
                <div>
                  <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>
                    Delivery Address *
                  </label>
                  <textarea name="address" value={form.address} onChange={handleChange}
                    className="input-warm" placeholder="Your full delivery address…" rows={2} required />
                  <p style={{ fontSize: '.7rem', color: 'var(--bronze)', marginTop: '.3rem' }}>+ ₱{DELIVERY_FEE} delivery fee</p>
                </div>
              )}

              {/* Payment */}
              <div>
                <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>
                  Payment Method *
                </label>
                <select name="payment_method" value={form.payment_method} onChange={handleChange} className="input-warm">
                  <option value="Cash">Cash on Pickup/Delivery</option>
                  <option value="GCash">GCash</option>
                  <option value="Maya">Maya</option>
                </select>
              </div>

              {/* Special request */}
              <div>
                <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>
                  Special Request
                </label>
                <textarea name="special_request" value={form.special_request} onChange={handleChange}
                  className="input-warm" placeholder="Allergies, special instructions…" rows={2} />
              </div>

              <button
                type="submit"
                disabled={submitting || items.length === 0 || !cafeOpen}
                className="btn-gold"
                style={{ marginTop: '.5rem', justifyContent: 'center', opacity: (submitting || items.length === 0 || !cafeOpen) ? .5 : 1, cursor: (submitting || items.length === 0 || !cafeOpen) ? 'not-allowed' : 'pointer' }}
              >
                {submitting ? 'Placing Order…' : `Place Order — ₱${grandTotal.toFixed(2)}`}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
