import { useState, useEffect } from 'react'
import { FiTrash2 } from 'react-icons/fi'
import { reservationsService } from '../../services/reservations'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Cancelled', 'Completed']
const STATUS_BADGE = {
  Pending:   'badge badge-pending',
  Confirmed: 'badge badge-ready',
  Cancelled: 'badge badge-cancelled',
  Completed: 'badge badge-completed',
}
const FILTERS = ['All', 'Pending', 'Confirmed', 'Cancelled', 'Completed']

export default function AdminReservations() {
  const { profile } = useAuth()
  const isAdmin = profile?.role === 'admin'
  const [reservations, setReservations] = useState([])
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    load()
    reservationsService.markAllRead().catch(() => {})
  }, [])

  const load = async () => {
    setLoading(true)
    const data = await reservationsService.getAll().catch(() => [])
    setReservations(data)
    setLoading(false)
  }

  const handleStatus = async (id, status) => {
    try {
      await reservationsService.updateStatus(id, status)
      setReservations(prev => prev.map(r => r.id === id ? { ...r, status } : r))
      toast.success('Status updated')
    } catch { toast.error('Failed to update.') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this reservation?')) return
    try {
      await reservationsService.delete(id)
      setReservations(prev => prev.filter(r => r.id !== id))
      toast.success('Deleted')
    } catch { toast.error('Failed to delete.') }
  }

  const filtered = reservations.filter(r => {
    const fMatch = filter === 'All' || r.status === filter
    const sMatch = !search || r.guest_name?.toLowerCase().includes(search.toLowerCase()) || r.contact?.includes(search)
    return fMatch && sMatch
  })

  const counts = FILTERS.reduce((acc, f) => {
    acc[f] = f === 'All' ? reservations.length : reservations.filter(r => r.status === f).length
    return acc
  }, {})

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', flexWrap: 'wrap' }}>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem' }}>Reservations</h1>
          {isAdmin && <span style={{ fontSize: '.65rem', letterSpacing: '.1em', textTransform: 'uppercase', background: 'rgba(59,130,246,.1)', color: '#1d4ed8', padding: '.2rem .6rem', borderRadius: 12 }}>View Only — Staff manage status</span>}
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or contact…"
          className="input-warm" style={{ width: 240, padding: '.4rem .75rem', fontSize: '.78rem' }} />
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
      </div>

      <div className="card-warm" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '4rem', display: 'flex', justifyContent: 'center' }}><div className="spinner" /></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.82rem' }}>
              <thead>
                <tr style={{ background: 'rgba(160,105,42,.04)', borderBottom: '1px solid rgba(160,105,42,.12)' }}>
                  {['Guest','Contact','Date','Time','Guests','Table Pref','Status','Special Req','Actions'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '.75rem 1rem', fontSize: '.62rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-faint)', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id} style={{ borderBottom: '1px solid rgba(160,105,42,.06)' }}>
                    <td style={{ padding: '.7rem 1rem', fontWeight: 500 }}>{r.guest_name}</td>
                    <td style={{ padding: '.7rem 1rem', color: 'var(--text-muted)' }}>{r.contact}</td>
                    <td style={{ padding: '.7rem 1rem' }}>
                      {new Date(r.reservation_date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td style={{ padding: '.7rem 1rem', color: 'var(--text-muted)' }}>{r.reservation_time}</td>
                    <td style={{ padding: '.7rem 1rem', textAlign: 'center' }}>{r.guests}</td>
                    <td style={{ padding: '.7rem 1rem', color: 'var(--text-muted)' }}>{r.table_pref || 'Any'}</td>
                    <td style={{ padding: '.7rem 1rem' }}>
                      <select value={r.status} onChange={e => !isAdmin && handleStatus(r.id, e.target.value)}
                        disabled={isAdmin}
                        title={isAdmin ? 'Only staff can update reservation status' : ''}
                        style={{ padding: '.25rem .5rem', fontSize: '.72rem', border: '1px solid rgba(160,105,42,.2)', background: 'transparent', fontFamily: 'Jost, sans-serif', cursor: isAdmin ? 'not-allowed' : 'pointer', opacity: isAdmin ? .7 : 1 }}>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '.7rem 1rem', color: 'var(--text-muted)', fontSize: '.75rem', maxWidth: 180 }}>
                      {r.special_req ? (r.special_req.length > 40 ? r.special_req.slice(0, 40) + '…' : r.special_req) : '—'}
                    </td>
                    <td style={{ padding: '.7rem 1rem' }}>
                      <button onClick={() => handleDelete(r.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: 4 }}>
                        <FiTrash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-faint)', fontSize: '.85rem' }}>No reservations found.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
