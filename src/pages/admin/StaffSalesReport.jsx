import { useState, useEffect } from 'react'
import { FiPlus, FiX } from 'react-icons/fi'
import { staffService } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const EMPTY_FORM = { report_date: new Date().toISOString().split('T')[0], total_orders: '', total_sales: '', notes: '' }

export default function StaffSalesReport() {
  const { user, profile } = useAuth()
  const [reports,  setReports]  = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form,     setForm]     = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    const data = await staffService.getSalesReports().catch(() => [])
    setReports(data)
    setLoading(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.report_date || !form.total_orders || !form.total_sales) {
      toast.error('Please fill in all required fields.'); return
    }

    setSubmitting(true)
    try {
      const result = await staffService.submitReport({
        staff_id:     user.id,
        report_date:  form.report_date,
        total_orders: Number(form.total_orders),
        total_sales:  Number(form.total_sales),
        notes:        form.notes || null,
      })
      setReports(prev => [{ ...result, staff: { name: profile?.full_name || 'You' } }, ...prev])
      setShowForm(false)
      setForm(EMPTY_FORM)
      toast.success('Report submitted!')
    } catch (err) {
      toast.error(err.message || 'Failed to submit report.')
    } finally {
      setSubmitting(false)
    }
  }

  const totalRevenue = reports.reduce((s, r) => s + Number(r.total_sales), 0)
  const totalOrders  = reports.reduce((s, r) => s + Number(r.total_orders), 0)

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem' }}>Sales Reports</h1>
          <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: '.2rem' }}>
            Total across all reports: <strong style={{ color: 'var(--bronze)' }}>₱{Number(totalRevenue).toFixed(2)}</strong> • {totalOrders} orders
          </p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-gold" style={{ padding: '.5rem 1.1rem', gap: '.4rem' }}>
          <FiPlus size={15} /> Submit Report
        </button>
      </div>

      <div className="card-warm" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '4rem', display: 'flex', justifyContent: 'center' }}><div className="spinner" /></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.82rem' }}>
              <thead>
                <tr style={{ background: 'rgba(160,105,42,.04)', borderBottom: '1px solid rgba(160,105,42,.12)' }}>
                  {['Date','Staff','Total Orders','Total Sales','Notes','Submitted'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '.75rem 1rem', fontSize: '.62rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-faint)', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reports.map(r => (
                  <tr key={r.id} style={{ borderBottom: '1px solid rgba(160,105,42,.06)' }}>
                    <td style={{ padding: '.7rem 1rem', fontWeight: 500 }}>
                      {new Date(r.report_date).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td style={{ padding: '.7rem 1rem', color: 'var(--text-muted)' }}>{r.staff?.name || '—'}</td>
                    <td style={{ padding: '.7rem 1rem', textAlign: 'center' }}>{r.total_orders}</td>
                    <td style={{ padding: '.7rem 1rem', fontFamily: 'Cormorant Garamond, serif', color: 'var(--bronze)', fontWeight: 600 }}>₱{Number(r.total_sales).toFixed(2)}</td>
                    <td style={{ padding: '.7rem 1rem', color: 'var(--text-muted)', fontSize: '.75rem', maxWidth: 200 }}>
                      {r.notes ? (r.notes.length > 60 ? r.notes.slice(0, 60) + '…' : r.notes) : '—'}
                    </td>
                    <td style={{ padding: '.7rem 1rem', color: 'var(--text-faint)', fontSize: '.72rem' }}>
                      {new Date(r.created_at).toLocaleString('en-PH')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {reports.length === 0 && (
              <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-faint)' }}>No reports submitted yet.</p>
            )}
          </div>
        )}
      </div>

      {/* Submit form modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 500, background: 'rgba(13,9,5,.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={e => { if (e.target === e.currentTarget) setShowForm(false) }}>
          <div style={{ background: 'var(--warm-white)', width: '100%', maxWidth: 440, border: '1px solid rgba(160,105,42,.15)', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem' }}>Submit Report</h2>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-faint)' }}><FiX size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Report Date *</label>
                <input type="date" value={form.report_date} onChange={e => setForm(p => ({ ...p, report_date: e.target.value }))} className="input-warm" required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Total Orders *</label>
                <input type="number" min="0" value={form.total_orders} onChange={e => setForm(p => ({ ...p, total_orders: e.target.value }))} className="input-warm" placeholder="0" required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Total Sales (₱) *</label>
                <input type="number" min="0" step="0.01" value={form.total_sales} onChange={e => setForm(p => ({ ...p, total_sales: e.target.value }))} className="input-warm" placeholder="0.00" required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Notes</label>
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                  className="input-warm" placeholder="Any observations, issues, or highlights…" rows={3} maxLength={600} />
              </div>
              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowForm(false)} className="btn-outline">Cancel</button>
                <button type="submit" disabled={submitting} className="btn-gold" style={{ opacity: submitting ? .6 : 1 }}>
                  {submitting ? 'Submitting…' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
