import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { FiStar } from 'react-icons/fi'
import { reviewsService } from '../../services/api'
import toast from 'react-hot-toast'

export default function ReviewPage() {
  const location = useLocation()
  const { profile } = useAuth()
  const prefill = location.state || {}

  const [rating, setRating] = useState(5)
  const [hover,  setHover]  = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ guest_name: '', comment: '' })

  useEffect(() => {
    const name = prefill.guest_name || profile?.full_name || ''
    if (name) setForm(p => ({ ...p, guest_name: name }))
  }, [prefill.guest_name, profile?.full_name])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.guest_name || !form.comment) { toast.error('Please fill in all fields.'); return }
    if (form.comment.length < 10) { toast.error('Review must be at least 10 characters.'); return }

    setSubmitting(true)
    try {
      await reviewsService.create({
        guest_name: form.guest_name,
        comment: form.comment,
        rating,
        status: 'Pending',
        is_read: false,
      })
      setSubmitted(true)
    } catch (err) {
      console.error('Review error:', err); toast.error(err?.message || 'Failed to submit review. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem' }}>
      <div style={{ textAlign: 'center', maxWidth: 440 }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>☕</div>
        <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', marginBottom: '.75rem' }}>Thank You!</h2>
        <p style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>
          Your review has been submitted and is pending approval. We appreciate your feedback!
        </p>
        <button className="btn-gold" style={{ marginTop: '2rem' }} onClick={() => { setSubmitted(false); setForm({ guest_name: '', comment: '' }); setRating(5) }}>
          Write Another
        </button>
      </div>
    </div>
  )

  return (
    <div className="page-enter" style={{ minHeight: '80vh' }}>
      <section style={{ background: 'linear-gradient(160deg, var(--ink), var(--umber))', padding: '5rem 1.5rem 3rem', textAlign: 'center' }}>
        <p style={{ fontSize: '.65rem', letterSpacing: '.3em', color: 'var(--bronze)', textTransform: 'uppercase', marginBottom: '.75rem' }}>Your Experience</p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 300, color: 'var(--warm-white)' }}>
          Leave a Review
        </h1>
      </section>

      <div style={{ maxWidth: 520, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Your Name *</label>
            <input name="guest_name" value={form.guest_name} onChange={e => setForm(p => ({ ...p, guest_name: e.target.value }))}
              className="input-warm" placeholder="Your name" required />
          </div>

          {/* Star rating */}
          <div>
            <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.75rem' }}>Rating *</label>
            <div style={{ display: 'flex', gap: '.5rem' }}>
              {[1,2,3,4,5].map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  onMouseEnter={() => setHover(n)}
                  onMouseLeave={() => setHover(0)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
                >
                  <FiStar size={28}
                    fill={(hover || rating) >= n ? 'var(--gold)' : 'none'}
                    stroke={(hover || rating) >= n ? 'var(--gold)' : 'var(--text-faint)'}
                    style={{ transition: 'all .15s' }}
                  />
                </button>
              ))}
              <span style={{ marginLeft: '.5rem', fontSize: '.78rem', color: 'var(--text-muted)', alignSelf: 'center' }}>
                {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}
              </span>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Your Review *</label>
            <textarea value={form.comment} onChange={e => setForm(p => ({ ...p, comment: e.target.value }))}
              className="input-warm" placeholder="Tell us about your experience…" rows={5} required minLength={10} maxLength={800} />
            <p style={{ fontSize: '.68rem', color: 'var(--text-faint)', marginTop: '.3rem' }}>{form.comment.length}/800</p>
          </div>

          <button type="submit" disabled={submitting} className="btn-gold" style={{ justifyContent: 'center', opacity: submitting ? .6 : 1 }}>
            {submitting ? 'Submitting…' : 'Submit Review'}
          </button>
        </form>
      </div>
    </div>
  )
}
