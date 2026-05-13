import { useState, useEffect } from 'react'
import { FiStar, FiCheck, FiX, FiTrash2 } from 'react-icons/fi'
import { reviewsService } from '../../services/api'
import toast from 'react-hot-toast'

const FILTERS = ['All', 'Pending', 'Approved', 'Rejected']

export default function AdminReviews() {
  const [reviews, setReviews] = useState([])
  const [filter, setFilter]   = useState('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    load()
    reviewsService.markAllRead().catch(() => {})
  }, [])

  const load = async () => {
    setLoading(true)
    const data = await reviewsService.getAll().catch(() => [])
    setReviews(data)
    setLoading(false)
  }

  const handleStatus = async (id, status) => {
    try {
      await reviewsService.updateStatus(id, status)
      setReviews(prev => prev.map(r => r.id === id ? { ...r, status } : r))
      toast.success(`Review ${status.toLowerCase()}`)
    } catch { toast.error('Failed to update.') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this review?')) return
    try {
      await reviewsService.delete(id)
      setReviews(prev => prev.filter(r => r.id !== id))
      toast.success('Deleted')
    } catch { toast.error('Failed to delete.') }
  }

  const filtered = reviews.filter(r => filter === 'All' || r.status === filter)
  const counts = FILTERS.reduce((acc, f) => {
    acc[f] = f === 'All' ? reviews.length : reviews.filter(r => r.status === f).length
    return acc
  }, {})
  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 0

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem' }}>Reviews</h1>
          <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: '.2rem' }}>
            Average rating: <span style={{ color: 'var(--bronze)', fontWeight: 600 }}>{avgRating} ★</span> from {reviews.length} reviews
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '.4rem .9rem', fontSize: '.7rem', letterSpacing: '.1em', textTransform: 'uppercase',
            border: '1px solid',
            borderColor: filter === f ? 'var(--gold)' : 'rgba(160,105,42,.2)',
            background: filter === f ? 'var(--gold)' : 'transparent',
            color: filter === f ? 'var(--ink)' : 'var(--text-muted)',
            cursor: 'pointer', transition: 'all .2s',
          }}>
            {f} ({counts[f]})
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {filtered.map(review => (
            <div key={review.id} className="card-warm" style={{ padding: '1.25rem', position: 'relative' }}>
              {/* Status badge */}
              <div style={{ position: 'absolute', top: 12, right: 12 }}>
                <span style={{
                  fontSize: '.6rem', letterSpacing: '.12em', textTransform: 'uppercase', padding: '3px 8px',
                  background:
                    review.status === 'Approved' ? 'rgba(34,197,94,.12)' :
                    review.status === 'Rejected' ? 'rgba(239,68,68,.12)' :
                    'rgba(201,168,76,.12)',
                  color:
                    review.status === 'Approved' ? '#166534' :
                    review.status === 'Rejected' ? '#b91c1c' :
                    '#7a5a1a',
                }}>
                  {review.status}
                </span>
              </div>

              {/* Stars */}
              <div style={{ display: 'flex', gap: '.2rem', marginBottom: '.75rem' }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <FiStar key={i} size={14}
                    fill={i < review.rating ? 'var(--gold)' : 'none'}
                    stroke={i < review.rating ? 'var(--gold)' : 'var(--text-faint)'}
                  />
                ))}
                <span style={{ fontSize: '.72rem', color: 'var(--text-faint)', marginLeft: '.3rem' }}>{review.rating}/5</span>
              </div>

              {/* Content */}
              <p style={{ fontSize: '.85rem', color: 'var(--text-body)', lineHeight: 1.65, marginBottom: '.75rem', fontStyle: 'italic' }}>
                "{review.comment}"
              </p>

              <p style={{ fontSize: '.72rem', color: 'var(--bronze)', fontWeight: 500, marginBottom: '.2rem' }}>
                — {review.guest_name}
              </p>
              <p style={{ fontSize: '.68rem', color: 'var(--text-faint)' }}>
                {new Date(review.created_at).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '.5rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(160,105,42,.1)' }}>
                {review.status !== 'Approved' && (
                  <button onClick={() => handleStatus(review.id, 'Approved')}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.3rem', padding: '.4rem', border: '1px solid rgba(34,197,94,.3)', background: 'rgba(34,197,94,.06)', color: '#166534', cursor: 'pointer', fontSize: '.72rem' }}>
                    <FiCheck size={13} /> Approve
                  </button>
                )}
                {review.status !== 'Rejected' && (
                  <button onClick={() => handleStatus(review.id, 'Rejected')}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.3rem', padding: '.4rem', border: '1px solid rgba(239,68,68,.3)', background: 'rgba(239,68,68,.06)', color: '#b91c1c', cursor: 'pointer', fontSize: '.72rem' }}>
                    <FiX size={13} /> Reject
                  </button>
                )}
                <button onClick={() => handleDelete(review.id)}
                  style={{ padding: '.4rem .65rem', border: '1px solid rgba(160,105,42,.2)', background: 'transparent', cursor: 'pointer', color: 'var(--text-faint)' }}>
                  <FiTrash2 size={13} />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-faint)' }}>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem' }}>No reviews found.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
