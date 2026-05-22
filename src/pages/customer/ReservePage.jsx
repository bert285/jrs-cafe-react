import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiCheckCircle } from 'react-icons/fi'
import { reservationsService } from '../../services/reservations'
import { settingsService } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

function useIsMobile() {
  const [m, setM] = useState(window.innerWidth <= 768)
  useEffect(() => {
    const fn = () => setM(window.innerWidth <= 768)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return m
}

const TABLE_PREFS = ['Any', 'Indoor', 'Outdoor', 'Window', 'Private']


export default function ReservePage() {
  const isMobile = useIsMobile()
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [cafeOpen, setCafeOpen] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(null)

  const [form, setForm] = useState({
    guest_name: '', contact: '', email: '',
    reservation_date: '', reservation_time: '',
    guests: 2, table_pref: 'Any', special_req: '',
  })

  useEffect(() => {
    settingsService.getCafeStatus().then(setCafeOpen).catch(() => {})
  }, [])

  const today = new Date().toISOString().split('T')[0]

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const validate = () => {
    if (!form.guest_name || !form.contact || !form.reservation_date || !form.reservation_time || !form.guests)
      return 'Please fill in all required fields.'
    if (!/^[0-9]{11}$/.test(form.contact))
      return 'Contact must be 11 digits (e.g. 09XXXXXXXXX).'
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      return 'Please enter a valid email.'
    if (Number(form.guests) < 1 || Number(form.guests) > 20)
      return 'Guests must be between 1 and 20.'
    if (form.reservation_date < today)
      return 'Reservation date must be today or later.'
    if (form.reservation_time < '06:00' || form.reservation_time > '21:00')
      return 'Reservations accepted between 6:00 AM and 9:00 PM.'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) { toast.error(err); return }

    setSubmitting(true)
    try {
      const result = await reservationsService.create({
        ...form,
        guests: Number(form.guests),
        status: 'Pending',
        is_read: false,
      })
      setSuccess(result)
    } catch (err) {
      toast.error(err.message || 'Failed to submit reservation.')
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="page-enter" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.5rem' }}>
        <div style={{ maxWidth: 500, textAlign: 'center' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(201,168,76,.15)', border: '2px solid var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <FiCheckCircle size={36} style={{ color: 'var(--gold)' }} />
          </div>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.5rem', marginBottom: '.75rem' }}>Reservation Submitted!</h2>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '2rem' }}>
            We've received your reservation for <strong>{success.guest_name}</strong> on{' '}
            <strong>{new Date(success.reservation_date).toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' })}</strong> at{' '}
            <strong>{success.reservation_time}</strong>.
            <br /><br />
            We'll confirm your reservation soon. Please arrive on time!
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-outline" onClick={() => setSuccess(null)}>Make Another</button>
            <a href="/"><button className="btn-outline">Go Home</button></a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-enter" style={{ minHeight: '80vh' }}>
      <section style={{ background: 'linear-gradient(160deg, var(--ink), var(--umber))', padding: isMobile ? '4rem 1rem 2.5rem' : '5rem 1.5rem 3rem', textAlign: 'center' }}>
        <p style={{ fontSize: '.65rem', letterSpacing: '.3em', color: 'var(--bronze)', textTransform: 'uppercase', marginBottom: '.75rem' }}>Reservations</p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 300, color: 'var(--warm-white)' }}>
          Book a Table
        </h1>
      </section>

      {!cafeOpen && (
        <div style={{ background: 'var(--umber)', color: 'var(--gold-light)', textAlign: 'center', padding: '.75rem', fontSize: '.78rem', letterSpacing: '.1em' }}>
          We're currently closed. You may only reserve for future dates.
        </div>
      )}

      <div style={{ maxWidth: 600, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '1rem' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Full Name *</label>
              <input name="guest_name" value={form.guest_name} onChange={handleChange} className="input-warm" placeholder="Your full name" required />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Contact * (11 digits)</label>
              <input name="contact" value={form.contact} onChange={handleChange} className="input-warm" placeholder="09XXXXXXXXX" maxLength={11} required />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Email (optional)</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} className="input-warm" placeholder="you@email.com" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Date *</label>
              <input name="reservation_date" type="date" min={today} value={form.reservation_date} onChange={handleChange} className="input-warm" required />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Time *</label>
              <input name="reservation_time" type="time" min="06:00" max="21:00" value={form.reservation_time} onChange={handleChange} className="input-warm" required />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Number of Guests *</label>
              <input name="guests" type="number" min={1} max={20} value={form.guests} onChange={handleChange} className="input-warm" required />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Table Preference</label>
              <select name="table_pref" value={form.table_pref} onChange={handleChange} className="input-warm">
                {TABLE_PREFS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Special Requests</label>
              <textarea name="special_req" value={form.special_req} onChange={handleChange} className="input-warm" placeholder="Dietary requirements, occasion notes…" rows={3} maxLength={600} />
            </div>
          </div>

          <p style={{ fontSize: '.72rem', color: 'var(--text-faint)', lineHeight: 1.6 }}>
            * Reservations accepted between 6:00 AM – 9:00 PM. Please arrive within 15 minutes of your booking.
          </p>

          <button type="submit" disabled={submitting} className="btn-gold" style={{ justifyContent: 'center', opacity: submitting ? .6 : 1 }}>
            {submitting ? 'Submitting…' : 'Submit Reservation'}
          </button>
        </form>
      </div>
    </div>
  )
}
