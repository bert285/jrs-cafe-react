import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../services/supabase'
import { reviewsService } from '../../services/api'
import toast from 'react-hot-toast'
import {
  FiUser, FiShoppingBag, FiCalendar, FiMapPin,
  FiBell, FiClock, FiLogOut, FiEdit2, FiSave,
  FiX, FiCheck, FiAlertCircle, FiPackage, FiStar
} from 'react-icons/fi'

function useIsMobile() {
  const [m, setM] = useState(window.innerWidth <= 768)
  useEffect(() => {
    const fn = () => setM(window.innerWidth <= 768)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return m
}

// ── Inline Review Widget ────────────────────────────────────────────────────
function InlineReview({ prefillName }) {
  const [rating,     setRating]     = useState(0)
  const [hover,      setHover]      = useState(0)
  const [comment,    setComment]    = useState('')
  const [name,       setName]       = useState(prefillName || '')
  const [submitting, setSubmitting] = useState(false)
  const [submitted,  setSubmitted]  = useState(false)

  useEffect(() => { if (prefillName) setName(prefillName) }, [prefillName])

  const handleSubmit = async () => {
    if (!rating)             { toast.error('Please select a star rating.'); return }
    if (!name.trim())        { toast.error('Please enter your name.'); return }
    if (comment.length < 10) { toast.error('Review must be at least 10 characters.'); return }
    setSubmitting(true)
    try {
      await reviewsService.create({ guest_name: name.trim(), comment, rating, status: 'Pending', is_read: false })
      setSubmitted(true)
      toast.success('Review submitted! Thank you.')
    } catch (err) { console.error('Review error:', err); toast.error(err?.message || 'Failed to submit review.') }
    finally { setSubmitting(false) }
  }

  if (submitted) return (
    <div style={{ textAlign: 'center', padding: '1.25rem', background: 'rgba(201,168,76,.06)', border: '1px solid rgba(201,168,76,.18)', marginTop: '1rem' }}>
      <span style={{ fontSize: '1.5rem' }}>☕</span>
      <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', marginTop: '.4rem' }}>Thanks for your review!</p>
      <p style={{ fontSize: '.75rem', color: 'var(--text-faint)', marginTop: '.2rem' }}>It will appear after approval.</p>
    </div>
  )

  return (
    <div style={{ marginTop: '1.25rem', padding: '1.25rem', background: 'rgba(201,168,76,.04)', border: '1px solid rgba(201,168,76,.12)' }}>
      <h4 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', marginBottom: '.85rem', textAlign: 'center' }}>Rate Your Experience</h4>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '.3rem', marginBottom: '.75rem' }}>
        {[1,2,3,4,5].map(n => (
          <button key={n} type="button"
            onClick={() => setRating(n)}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 3 }}>
            <FiStar size={26}
              fill={(hover || rating) >= n ? 'var(--gold)' : 'none'}
              stroke={(hover || rating) >= n ? 'var(--gold)' : 'var(--text-faint)'}
              style={{ transition: 'all .12s' }}
            />
          </button>
        ))}
      </div>
      {rating > 0 && (
        <p style={{ textAlign: 'center', fontSize: '.72rem', color: 'var(--bronze)', marginBottom: '.75rem' }}>
          {['','Poor','Fair','Good','Very Good','Excellent'][rating]}
        </p>
      )}
      <div style={{ marginBottom: '.65rem' }}>
        <label style={{ display: 'block', fontSize: '.62rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.3rem' }}>Your Name</label>
        <input value={name} onChange={e => setName(e.target.value)}
          style={{ width: '100%', padding: '.55rem .8rem', border: '1px solid rgba(160,105,42,.2)', background: 'var(--warm-white)', fontFamily: 'Jost, sans-serif', fontSize: '.85rem', outline: 'none' }}
          placeholder="Your name" />
      </div>
      <div style={{ marginBottom: '.85rem' }}>
        <label style={{ display: 'block', fontSize: '.62rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.3rem' }}>Your Review</label>
        <textarea value={comment} onChange={e => setComment(e.target.value)} rows={3}
          style={{ width: '100%', padding: '.55rem .8rem', border: '1px solid rgba(160,105,42,.2)', background: 'var(--warm-white)', fontFamily: 'Jost, sans-serif', fontSize: '.85rem', outline: 'none', resize: 'vertical' }}
          placeholder="Tell us about your experience…" />
        <p style={{ fontSize: '.62rem', color: 'var(--text-faint)', marginTop: '.15rem' }}>{comment.length}/800</p>
      </div>
      <button onClick={handleSubmit} disabled={submitting}
        style={{ width: '100%', padding: '.6rem', background: submitting ? 'rgba(201,168,76,.5)' : 'var(--gold)', border: 'none', cursor: submitting ? 'not-allowed' : 'pointer', fontFamily: 'Jost, sans-serif', fontSize: '.75rem', letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--ink)' }}>
        {submitting ? 'Submitting…' : 'Submit Review'}
      </button>
    </div>
  )
}

// ── helpers ─────────────────────────────────────────────────────────────────
const fmt = (d) =>
  d ? new Date(d).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'

const STATUS_COLOR = {
  Received:         { bg: 'rgba(234,179,8,.12)',   text: '#a16207' },
  Preparing:        { bg: 'rgba(249,115,22,.12)',  text: '#c2410c' },
  'Ready for Pickup': { bg: 'rgba(139,92,246,.12)', text: '#6d28d9' },
  Delivered:        { bg: 'rgba(16,185,129,.12)',  text: '#065f46' },
  Completed:        { bg: 'rgba(16,185,129,.12)',  text: '#065f46' },
  Cancelled:        { bg: 'rgba(239,68,68,.12)',   text: '#b91c1c' },
  Pending:          { bg: 'rgba(234,179,8,.12)',   text: '#a16207' },
  Confirmed:        { bg: 'rgba(59,130,246,.12)',  text: '#1d4ed8' },
}

const TRACKING_STEPS = ['Received', 'Preparing', 'Ready for Pickup', 'Delivered', 'Completed']

function StatusBadge({ status }) {
  const c = STATUS_COLOR[status] || { bg: 'rgba(100,100,100,.1)', text: '#555' }
  return (
    <span style={{
      background: c.bg, color: c.text,
      padding: '.15rem .6rem', borderRadius: 20,
      fontSize: '.72rem', fontWeight: 600, letterSpacing: '.04em'
    }}>{status}</span>
  )
}

// ── Sidebar nav item ─────────────────────────────────────────────────────────
function NavItem({ id, label, icon: Icon, active, badge, onClick }) {
  return (
    <button onClick={() => onClick(id)} style={{
      display: 'flex', alignItems: 'center', gap: '.75rem',
      width: '100%', padding: '.75rem 1rem', border: 'none',
      background: active ? 'rgba(201,168,76,.12)' : 'transparent',
      borderLeft: active ? '3px solid var(--gold)' : '3px solid transparent',
      cursor: 'pointer', fontFamily: 'Jost, sans-serif', fontSize: '.85rem',
      color: active ? 'var(--gold)' : 'var(--text-muted)',
      fontWeight: active ? 600 : 400, textAlign: 'left',
      transition: 'all .15s',
    }}>
      <Icon size={16} />
      <span style={{ flex: 1 }}>{label}</span>
      {badge > 0 && (
        <span style={{
          background: '#ef4444', color: '#fff',
          borderRadius: 10, padding: '0 .4rem',
          fontSize: '.65rem', fontWeight: 700,
        }}>{badge}</span>
      )}
    </button>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// TAB: Profile
// ═══════════════════════════════════════════════════════════════════════════
function ProfileTab({ profile, user, reload }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ full_name: '', phone: '' })
  const [saving, setSaving] = useState(false)
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' })
  const [changingPw, setChangingPw] = useState(false)

  useEffect(() => {
    if (profile) setForm({ full_name: profile.full_name || '', phone: profile.phone || '' })
  }, [profile])

  const saveProfile = async () => {
    if (!form.full_name.trim()) { toast.error('Name is required'); return }
    setSaving(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: form.full_name.trim(), phone: form.phone.trim() || null })
        .eq('id', user.id)
      if (error) throw error
      toast.success('Profile updated!')
      setEditing(false)
      reload()
    } catch (e) { toast.error(e.message) }
    finally { setSaving(false) }
  }

  const changePassword = async () => {
    if (pwForm.next.length < 6) { toast.error('Password must be at least 6 characters'); return }
    if (pwForm.next !== pwForm.confirm) { toast.error('Passwords do not match'); return }
    setChangingPw(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: pwForm.next })
      if (error) throw error
      toast.success('Password changed!')
      setPwForm({ current: '', next: '', confirm: '' })
    } catch (e) { toast.error(e.message) }
    finally { setChangingPw(false) }
  }

  const inp = { width: '100%', padding: '.65rem .9rem', border: '1px solid rgba(160,105,42,.2)', background: 'var(--warm-white)', fontFamily: 'Jost, sans-serif', fontSize: '.88rem', color: 'var(--text-body)', outline: 'none' }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem' }}>My Profile</h2>
        {!editing
          ? <button onClick={() => setEditing(true)} className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '.4rem', padding: '.4rem .9rem' }}><FiEdit2 size={13} /> Edit</button>
          : <div style={{ display: 'flex', gap: '.5rem' }}>
              <button onClick={() => setEditing(false)} className="btn-outline" style={{ padding: '.4rem .8rem' }}><FiX size={13} /></button>
              <button onClick={saveProfile} disabled={saving} className="btn-gold" style={{ padding: '.4rem .9rem', display: 'flex', alignItems: 'center', gap: '.3rem' }}><FiSave size={13} /> {saving ? 'Saving…' : 'Save'}</button>
            </div>
        }
      </div>

      {/* Avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem' }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--gold), var(--bronze))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', color: 'var(--ink)',
        }}>
          {(profile?.full_name || user?.email || 'U')[0].toUpperCase()}
        </div>
        <div>
          <p style={{ fontWeight: 600, fontSize: '1.05rem' }}>{profile?.full_name || 'Customer'}</p>
          <p style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>{user?.email}</p>
          <p style={{ fontSize: '.7rem', color: 'var(--bronze)', letterSpacing: '.08em', textTransform: 'uppercase', marginTop: '.2rem' }}>Member since {fmtDate(user?.created_at)}</p>
        </div>
      </div>

      {/* Fields */}
      <div style={{ display: 'grid', gap: '1rem', maxWidth: 480 }}>
        {[
          { label: 'Full Name', key: 'full_name', placeholder: 'Your full name' },
          { label: 'Phone', key: 'phone', placeholder: 'e.g. 09XXXXXXXXX' },
        ].map(({ label, key, placeholder }) => (
          <div key={key}>
            <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.35rem' }}>{label}</label>
            {editing
              ? <input type="text" value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} placeholder={placeholder} style={inp} />
              : <p style={{ fontSize: '.9rem', color: 'var(--text-body)', padding: '.5rem 0', borderBottom: '1px solid rgba(160,105,42,.08)' }}>{key === 'phone' ? profile?.phone || '—' : profile?.full_name || '—'}</p>
            }
          </div>
        ))}
        <div>
          <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.35rem' }}>Email</label>
          <p style={{ fontSize: '.9rem', color: 'var(--text-faint)', padding: '.5rem 0' }}>{user?.email} <span style={{ fontSize: '.68rem' }}>(cannot be changed)</span></p>
        </div>
      </div>

      {/* Change Password */}
      <div style={{ marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(160,105,42,.1)' }}>
        <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', marginBottom: '1rem' }}>Change Password</h3>
        <div style={{ display: 'grid', gap: '.85rem', maxWidth: 380 }}>
          {[
            { label: 'New Password', key: 'next', placeholder: 'Min. 6 characters' },
            { label: 'Confirm Password', key: 'confirm', placeholder: 'Re-enter new password' },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.35rem' }}>{label}</label>
              <input type="password" value={pwForm[key]} onChange={e => setPwForm(p => ({ ...p, [key]: e.target.value }))} placeholder={placeholder} style={inp} />
            </div>
          ))}
          <button onClick={changePassword} disabled={changingPw} className="btn-gold" style={{ width: 'fit-content', padding: '.5rem 1.25rem' }}>
            {changingPw ? 'Updating…' : 'Update Password'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// TAB: Orders + Tracking
// ═══════════════════════════════════════════════════════════════════════════
function OrdersTab({ userId, profile }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (!userId) return
    setLoading(true)
    supabase
      .from('orders')
      .select('*, order_items(*, products(name, image_url))')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error) setOrders(data || [])
        setLoading(false)
      })
  }, [userId])

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-faint)' }}>Loading orders…</div>

  if (!orders.length) return (
    <div style={{ textAlign: 'center', padding: '4rem' }}>
      <FiShoppingBag size={40} style={{ color: 'var(--text-faint)', marginBottom: '1rem' }} />
      <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: 'var(--text-muted)' }}>No orders yet</p>
      <p style={{ fontSize: '.8rem', color: 'var(--text-faint)', marginTop: '.5rem' }}>Your order history will appear here.</p>
    </div>
  )

  return (
    <div>
      <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', marginBottom: '1.5rem' }}>My Orders</h2>

      {selected ? (
        // ── Order Detail / Tracking view
        <div>
          <button onClick={() => setSelected(null)} className="btn-outline" style={{ marginBottom: '1.25rem', padding: '.4rem .9rem', fontSize: '.78rem' }}>← Back to Orders</button>

          {/* Tracking Progress */}
          {selected.status !== 'Cancelled' && (
            <div className="card-warm" style={{ padding: '1.5rem', marginBottom: '1.25rem' }}>
              <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.15rem', marginBottom: '1.25rem' }}>Order Tracking</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 0, overflowX: 'auto', paddingBottom: '.5rem' }}>
                {TRACKING_STEPS.map((step, i) => {
                  const idx = TRACKING_STEPS.indexOf(selected.status)
                  const done = i <= idx
                  const active = i === idx
                  return (
                    <div key={step} style={{ display: 'flex', alignItems: 'center', flex: i < TRACKING_STEPS.length - 1 ? 1 : 'none' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '.3rem', minWidth: 70 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%',
                          background: done ? (active ? 'var(--gold)' : '#10b981') : 'rgba(160,105,42,.1)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          border: active ? '3px solid var(--gold)' : 'none',
                          transition: 'all .3s',
                        }}>
                          {done && !active ? <FiCheck size={14} color="#fff" /> : <span style={{ fontSize: '.65rem', color: done ? '#fff' : 'var(--text-faint)', fontWeight: 700 }}>{i+1}</span>}
                        </div>
                        <span style={{ fontSize: '.62rem', color: done ? 'var(--gold)' : 'var(--text-faint)', fontWeight: done ? 600 : 400, textAlign: 'center', lineHeight: 1.2 }}>{step}</span>
                      </div>
                      {i < TRACKING_STEPS.length - 1 && (
                        <div style={{ flex: 1, height: 2, background: i < TRACKING_STEPS.indexOf(selected.status) ? '#10b981' : 'rgba(160,105,42,.1)', transition: 'all .3s', margin: '0 .25rem', marginBottom: 20 }} />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Order info */}
          <div className="card-warm" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '.5rem' }}>
              <div>
                <p style={{ fontWeight: 600 }}>Order #{selected.id.slice(0, 8).toUpperCase()}</p>
                <p style={{ fontSize: '.75rem', color: 'var(--text-faint)' }}>{fmt(selected.created_at)}</p>
              </div>
              <StatusBadge status={selected.status} />
            </div>

            {/* Items */}
            <div style={{ borderTop: '1px solid rgba(160,105,42,.08)', paddingTop: '1rem', marginBottom: '1rem' }}>
              {(selected.order_items || []).map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '.4rem 0', fontSize: '.85rem' }}>
                  <span>{item.products?.name || 'Item'} <span style={{ color: 'var(--text-faint)' }}>x{item.quantity}</span></span>
                  <span>₱{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Summary */}
            {[
              ['Payment Method', selected.payment_method || '—'],
              ['Delivery Type', selected.delivery_option || '—'],
              ...(selected.notes ? [['Notes', selected.notes]] : []),
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.78rem', padding: '.25rem 0', borderBottom: '1px solid rgba(160,105,42,.05)' }}>
                <span style={{ color: 'var(--text-faint)' }}>{k}</span>
                <span>{v}</span>
              </div>
            ))}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', fontWeight: 700, fontSize: '.95rem' }}>
              <span>Total</span>
              <span style={{ color: 'var(--gold)' }}>₱{Number(selected.total_amount || 0).toFixed(2)}</span>
            </div>
          </div>

          {/* Review widget — only show for completed/delivered orders */}
          {['Delivered', 'Completed'].includes(selected.status) && (
            <InlineReview prefillName={profile?.full_name || ''} />
          )}
        </div>
      ) : (
        // ── Orders list
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.85rem' }}>
          {orders.map(o => (
            <div key={o.id} className="card-warm" style={{ padding: '1.25rem', cursor: 'pointer', transition: 'box-shadow .2s' }}
              onClick={() => setSelected(o)}
              onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(201,168,76,.12)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = ''}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '.5rem' }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '.9rem' }}>Order #{o.id.slice(0, 8).toUpperCase()}</p>
                  <p style={{ fontSize: '.72rem', color: 'var(--text-faint)', marginTop: '.15rem' }}>{fmt(o.created_at)}</p>
                  <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: '.2rem' }}>
                    {(o.order_items || []).length} item{(o.order_items || []).length !== 1 ? 's' : ''} · ₱{Number(o.total_amount || 0).toFixed(2)}
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '.4rem' }}>
                  <StatusBadge status={o.status} />
                  <span style={{ fontSize: '.68rem', color: 'var(--bronze)' }}>View details →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// TAB: Reservations
// ═══════════════════════════════════════════════════════════════════════════
function ReservationsTab({ userId, profile }) {
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return
    setLoading(true)
    supabase
      .from('reservations')
      .select('*')
      .eq('user_id', userId)
      .order('reservation_date', { ascending: false })
      .then(({ data, error }) => {
        if (!error) setReservations(data || [])
        setLoading(false)
      })
  }, [userId])

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-faint)' }}>Loading reservations…</div>

  if (!reservations.length) return (
    <div style={{ textAlign: 'center', padding: '4rem' }}>
      <FiCalendar size={40} style={{ color: 'var(--text-faint)', marginBottom: '1rem' }} />
      <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: 'var(--text-muted)' }}>No reservations</p>
      <p style={{ fontSize: '.8rem', color: 'var(--text-faint)', marginTop: '.5rem' }}>Your table reservations will appear here.</p>
    </div>
  )

  return (
    <div>
      <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', marginBottom: '1.5rem' }}>My Reservations</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '.85rem' }}>
        {reservations.map(r => (
          <div key={r.id} className="card-warm" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '.5rem' }}>
              <div>
                <p style={{ fontWeight: 600, fontSize: '.95rem' }}>{fmtDate(r.reservation_date)}</p>
                <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: '.2rem' }}>
                  {r.time_slot || r.reservation_time || '—'} · {r.party_size || r.guests || 1} guest{(r.party_size || r.guests || 1) !== 1 ? 's' : ''}
                </p>
                {r.special_requests && (
                  <p style={{ fontSize: '.75rem', color: 'var(--text-faint)', marginTop: '.3rem', fontStyle: 'italic' }}>"{r.special_requests}"</p>
                )}
              </div>
              <StatusBadge status={r.status || 'Pending'} />
            </div>

            <div style={{ marginTop: '.75rem', paddingTop: '.75rem', borderTop: '1px solid rgba(160,105,42,.07)' }}>
              {[
                ['Name', r.customer_name || r.name || '—'],
                ['Contact', r.customer_phone || r.phone || '—'],
                ['Booked on', fmt(r.created_at)],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.75rem', padding: '.2rem 0' }}>
                  <span style={{ color: 'var(--text-faint)' }}>{k}</span>
                  <span>{v}</span>
                </div>
              ))}
            </div>

            {/* Review widget — only show for completed/confirmed reservations */}
            {['Confirmed', 'Completed'].includes(r.status) && (
              <InlineReview prefillName={profile?.full_name || ''} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// TAB: Notifications
// ═══════════════════════════════════════════════════════════════════════════
function NotificationsTab({ userId, onRead }) {
  const [notifs, setNotifs] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    setNotifs(data || [])
    setLoading(false)
  }

  useEffect(() => { if (userId) load() }, [userId])

  const markRead = async (id) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id)
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
    onRead()
  }

  const markAllRead = async () => {
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId).eq('is_read', false)
    setNotifs(prev => prev.map(n => ({ ...n, is_read: true })))
    onRead()
  }

  const ICON = { order: FiShoppingBag, reservation: FiCalendar, info: FiAlertCircle, promo: FiPackage }

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-faint)' }}>Loading…</div>

  const unread = notifs.filter(n => !n.is_read).length

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '.5rem' }}>
        <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem' }}>Notifications {unread > 0 && <span style={{ fontSize: '1rem', color: 'var(--gold)' }}>({unread} new)</span>}</h2>
        {unread > 0 && <button onClick={markAllRead} className="btn-outline" style={{ padding: '.35rem .9rem', fontSize: '.75rem' }}>Mark all as read</button>}
      </div>

      {!notifs.length ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <FiBell size={40} style={{ color: 'var(--text-faint)', marginBottom: '1rem' }} />
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: 'var(--text-muted)' }}>No notifications</p>
          <p style={{ fontSize: '.8rem', color: 'var(--text-faint)', marginTop: '.5rem' }}>We'll let you know when something happens.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.6rem' }}>
          {notifs.map(n => {
            const Icon = ICON[n.type] || FiBell
            return (
              <div key={n.id} className="card-warm" style={{
                padding: '1rem 1.25rem', display: 'flex', alignItems: 'flex-start', gap: '.9rem',
                background: n.is_read ? '' : 'rgba(201,168,76,.04)',
                borderLeft: n.is_read ? '' : '3px solid var(--gold)',
              }}>
                <div style={{ padding: '.4rem', background: 'rgba(201,168,76,.1)', borderRadius: '50%', flexShrink: 0 }}>
                  <Icon size={15} style={{ color: 'var(--gold)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '.88rem', fontWeight: n.is_read ? 400 : 600 }}>{n.message}</p>
                  <p style={{ fontSize: '.7rem', color: 'var(--text-faint)', marginTop: '.2rem' }}>{fmt(n.created_at)}</p>
                </div>
                {!n.is_read && (
                  <button onClick={() => markRead(n.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-faint)', padding: '.2rem', flexShrink: 0 }} title="Mark as read">
                    <FiCheck size={14} />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN AccountPage
// ═══════════════════════════════════════════════════════════════════════════
export default function AccountPage() {
  const { user, profile, signOut, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [tab, setTab] = useState(location.state?.tab || 'profile')
  const [unreadNotifs, setUnreadNotifs] = useState(0)
  const [profileData, setProfileData] = useState(null)
  const isMobile = useIsMobile()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) navigate('/login')
  }, [user, authLoading, navigate])

  // Load profile
  const loadProfile = async () => {
    if (!user) return
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    setProfileData(data)
  }

  // Count unread notifications
  const countUnread = async () => {
    if (!user) return
    const { count } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('is_read', false)
    setUnreadNotifs(count || 0)
  }

  useEffect(() => {
    if (user) { loadProfile(); countUnread() }
  }, [user])

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  if (authLoading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div className="spinner" />
    </div>
  )

  if (!user) return null

  const tabs = [
    { id: 'profile',       label: 'My Profile',      icon: FiUser },
    { id: 'orders',        label: 'Order History',   icon: FiShoppingBag },
    { id: 'tracking',      label: 'Track Order',     icon: FiMapPin },
    { id: 'reservations',  label: 'Reservations',    icon: FiCalendar },
    { id: 'notifications', label: 'Notifications',   icon: FiBell, badge: unreadNotifs },
  ]

  const currentProfile = profileData || profile

  return (
    <div style={{ minHeight: '60vh', padding: '2rem 0' }}>
      {/* Mobile header */}
      <div style={{ display: 'none' }} className="mobile-account-header" />

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 1rem', display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '220px 1fr', gap: '1.5rem', alignItems: 'start' }}>

        {/* ── SIDEBAR ── */}
        {!isMobile && <aside className="card-warm" style={{ padding: '1rem 0', position: 'sticky', top: '1rem' }}>
          <div style={{ padding: '1rem 1.25rem 1.25rem', borderBottom: '1px solid rgba(160,105,42,.08)' }}>
            <div style={{
              width: 48, height: 48, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--gold), var(--bronze))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: 'var(--ink)',
              marginBottom: '.6rem',
            }}>
              {(currentProfile?.full_name || user?.email || 'U')[0].toUpperCase()}
            </div>
            <p style={{ fontWeight: 600, fontSize: '.85rem' }}>{currentProfile?.full_name || 'Customer'}</p>
            <p style={{ fontSize: '.68rem', color: 'var(--text-faint)', marginTop: '.15rem' }}>{user?.email}</p>
          </div>

          <nav style={{ padding: '.5rem 0' }}>
            {tabs.map(t => (
              <NavItem key={t.id} {...t} active={tab === t.id} onClick={setTab} />
            ))}
          </nav>

          <div style={{ padding: '.5rem 0', borderTop: '1px solid rgba(160,105,42,.08)', marginTop: '.5rem' }}>
            <button onClick={handleSignOut} style={{
              display: 'flex', alignItems: 'center', gap: '.75rem',
              width: '100%', padding: '.75rem 1rem', border: 'none',
              background: 'transparent', cursor: 'pointer',
              fontFamily: 'Jost, sans-serif', fontSize: '.85rem',
              color: '#ef4444', textAlign: 'left',
            }}>
              <FiLogOut size={16} /> Sign Out
            </button>
          </div>
        </aside>}

        {/* ── MOBILE TAB STRIP ── */}
        {isMobile && (
          <div style={{ display: 'flex', overflowX: 'auto', gap: '.4rem', padding: '.5rem 0', marginBottom: '.75rem', scrollbarWidth: 'none' }}>
            {tabs.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                flexShrink: 0, display: 'flex', alignItems: 'center', gap: '.35rem',
                padding: '.45rem .85rem', border: 'none', borderRadius: 20,
                background: tab === t.id ? 'var(--gold)' : 'rgba(201,168,76,.1)',
                color: tab === t.id ? 'var(--ink)' : 'var(--text-muted)',
                fontFamily: 'Jost, sans-serif', fontSize: '.72rem', fontWeight: tab === t.id ? 600 : 400,
                cursor: 'pointer', whiteSpace: 'nowrap',
              }}>
                <t.icon size={13} />
                {t.label}
                {t.badge > 0 && <span style={{ background: '#ef4444', color: '#fff', borderRadius: 10, padding: '0 .35rem', fontSize: '.6rem' }}>{t.badge}</span>}
              </button>
            ))}
          </div>
        )}

        {/* ── CONTENT ── */}
        <main className="card-warm" style={{ padding: isMobile ? '1.25rem' : '1.75rem' }}>
          {tab === 'profile' && <ProfileTab profile={currentProfile} user={user} reload={loadProfile} />}
          {tab === 'orders' && <OrdersTab userId={user?.id} profile={currentProfile} />}
          {tab === 'tracking' && <OrdersTab userId={user?.id} profile={currentProfile} />}
          {tab === 'reservations' && <ReservationsTab userId={user?.id} profile={currentProfile} />}
          {tab === 'notifications' && <NotificationsTab userId={user?.id} onRead={countUnread} />}
        </main>
      </div>

      {/* Responsive style */}
      <style>{`
        @media (max-width: 640px) {
          .card-warm:first-of-type { display: none !important; }
          div[style*="grid-template-columns"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
