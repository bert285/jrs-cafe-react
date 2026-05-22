import { useState, useEffect } from 'react'
import { FiFileText, FiTrendingUp, FiShoppingBag, FiCalendar, FiSearch, FiDownload } from 'react-icons/fi'
import { staffService } from '../../services/api'
import toast from 'react-hot-toast'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'

const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

export default function AdminSalesReport() {
  const [reports,  setReports]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo,   setDateTo]   = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    const data = await staffService.getSalesReports().catch(() => [])
    setReports(data)
    setLoading(false)
  }

  // Filter reports
  const filtered = reports.filter(r => {
    const staffName = (r.staff?.name || '').toLowerCase()
    const matchSearch = !search || staffName.includes(search.toLowerCase()) ||
      (r.notes || '').toLowerCase().includes(search.toLowerCase())
    const matchFrom = !dateFrom || r.report_date >= dateFrom
    const matchTo   = !dateTo   || r.report_date <= dateTo
    return matchSearch && matchFrom && matchTo
  })

  // Aggregates
  const totalRevenue = filtered.reduce((s, r) => s + Number(r.total_sales  || 0), 0)
  const totalOrders  = filtered.reduce((s, r) => s + Number(r.total_orders || 0), 0)
  const avgSale      = filtered.length ? totalRevenue / filtered.length : 0

  // Export CSV
  const exportCSV = () => {
    const header = ['Date', 'Staff', 'Total Orders', 'Total Sales (PHP)', 'Notes', 'Submitted At']
    const rows = filtered.map(r => [
      r.report_date,
      r.staff?.name || '—',
      r.total_orders,
      Number(r.total_sales).toFixed(2),
      (r.notes || '').replace(/,/g, ';'),
      fmtDateTime(r.created_at),
    ])
    const csv = [header, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a'); a.href = url
    a.download = `sales-reports-${new Date().toISOString().split('T')[0]}.csv`
    a.click(); URL.revokeObjectURL(url)
    toast.success('CSV exported!')
  }

  const inp = {
    padding: '.5rem .85rem', border: '1px solid rgba(160,105,42,.2)',
    background: 'var(--warm-white)', fontFamily: 'Jost, sans-serif',
    fontSize: '.82rem', color: 'var(--text-body)', outline: 'none',
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem' }}>Staff Sales Reports</h1>
          <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: '.2rem' }}>
            All reports submitted by staff members
          </p>
        </div>
        {filtered.length > 0 && (
          <button onClick={exportCSV} className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '.4rem', padding: '.5rem 1rem', fontSize: '.75rem' }}>
            <FiDownload size={14} /> Export CSV
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        {[
          { label: 'Total Reports',  value: filtered.length,              icon: FiFileText,    color: '#1d4ed8' },
          { label: 'Total Orders',   value: totalOrders,                  icon: FiShoppingBag, color: '#c2410c' },
          { label: 'Total Revenue',  value: `₱${totalRevenue.toFixed(2)}`, icon: FiTrendingUp,  color: '#065f46' },
          { label: 'Avg per Report', value: `₱${avgSale.toFixed(2)}`,     icon: FiCalendar,    color: '#6d28d9' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card-warm" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ fontSize: '.68rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: '.4rem' }}>{label}</p>
                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-body)' }}>{value}</p>
              </div>
              <div style={{ padding: '.5rem', background: `${color}18`, borderRadius: 8 }}>
                <Icon size={18} style={{ color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card-warm" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem', display: 'flex', gap: '.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', flex: 1, minWidth: 180 }}>
          <FiSearch size={15} style={{ color: 'var(--text-faint)', flexShrink: 0 }} />
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by staff or notes…"
            style={{ ...inp, border: 'none', flex: 1, background: 'transparent', padding: '.3rem 0' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '.72rem', color: 'var(--text-faint)' }}>From</span>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={inp} />
          <span style={{ fontSize: '.72rem', color: 'var(--text-faint)' }}>To</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={inp} />
          {(search || dateFrom || dateTo) && (
            <button onClick={() => { setSearch(''); setDateFrom(''); setDateTo('') }}
              style={{ background: 'none', border: '1px solid rgba(160,105,42,.2)', cursor: 'pointer', padding: '.4rem .75rem', fontSize: '.72rem', color: 'var(--text-muted)' }}>
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card-warm" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '4rem', display: 'flex', justifyContent: 'center' }}>
            <div className="spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <FiFileText size={36} style={{ color: 'var(--text-faint)', marginBottom: '1rem' }} />
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: 'var(--text-muted)', marginBottom: '.5rem' }}>
              {reports.length === 0 ? 'No reports submitted yet.' : 'No reports match your filters.'}
            </p>
            <p style={{ fontSize: '.78rem', color: 'var(--text-faint)' }}>
              {reports.length === 0 ? 'Staff members can submit reports from their dashboard.' : 'Try adjusting the search or date range.'}
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.82rem' }}>
              <thead>
                <tr style={{ background: 'rgba(160,105,42,.04)', borderBottom: '1px solid rgba(160,105,42,.12)' }}>
                  {['Report Date', 'Staff Member', 'Total Orders', 'Total Sales', 'Notes', 'Submitted At'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '.75rem 1rem', fontSize: '.62rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-faint)', fontWeight: 500, whiteSpace: 'nowrap' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id}
                    onClick={() => setSelected(r)}
                    style={{ borderBottom: '1px solid rgba(160,105,42,.06)', cursor: 'pointer', transition: 'background .15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(201,168,76,.04)'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}
                  >
                    <td style={{ padding: '.7rem 1rem', fontWeight: 500, whiteSpace: 'nowrap' }}>
                      {fmtDate(r.report_date)}
                    </td>
                    <td style={{ padding: '.7rem 1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: '50%',
                          background: 'linear-gradient(135deg, var(--gold), var(--bronze))',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '.7rem', fontWeight: 700, color: 'var(--ink)', flexShrink: 0,
                        }}>
                          {(r.staff?.name || '?')[0].toUpperCase()}
                        </div>
                        <span style={{ color: 'var(--text-body)' }}>{r.staff?.name || '—'}</span>
                      </div>
                    </td>
                    <td style={{ padding: '.7rem 1rem', textAlign: 'center' }}>
                      <span style={{ background: 'rgba(59,130,246,.1)', color: '#1d4ed8', padding: '.15rem .6rem', borderRadius: 12, fontSize: '.75rem', fontWeight: 600 }}>
                        {r.total_orders}
                      </span>
                    </td>
                    <td style={{ padding: '.7rem 1rem', fontFamily: 'Cormorant Garamond, serif', fontSize: '1rem', color: 'var(--bronze)', fontWeight: 600 }}>
                      ₱{Number(r.total_sales).toFixed(2)}
                    </td>
                    <td style={{ padding: '.7rem 1rem', color: 'var(--text-muted)', fontSize: '.75rem', maxWidth: 220 }}>
                      {r.notes ? (r.notes.length > 55 ? r.notes.slice(0, 55) + '…' : r.notes) : <span style={{ color: 'var(--text-faint)', fontStyle: 'italic' }}>—</span>}
                    </td>
                    <td style={{ padding: '.7rem 1rem', color: 'var(--text-faint)', fontSize: '.72rem', whiteSpace: 'nowrap' }}>
                      {fmtDateTime(r.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
              {/* Footer total row */}
              <tfoot>
                <tr style={{ background: 'rgba(201,168,76,.04)', borderTop: '2px solid rgba(160,105,42,.12)' }}>
                  <td style={{ padding: '.7rem 1rem', fontSize: '.72rem', letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--text-faint)', fontWeight: 600 }} colSpan={2}>
                    Total ({filtered.length} report{filtered.length !== 1 ? 's' : ''})
                  </td>
                  <td style={{ padding: '.7rem 1rem', textAlign: 'center', fontWeight: 700 }}>{totalOrders}</td>
                  <td style={{ padding: '.7rem 1rem', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.05rem', color: 'var(--gold)', fontWeight: 700 }}>
                    ₱{totalRevenue.toFixed(2)}
                  </td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 500, background: 'rgba(13,9,5,.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={e => { if (e.target === e.currentTarget) setSelected(null) }}
        >
          <div style={{ background: 'var(--warm-white)', width: '100%', maxWidth: 440, border: '1px solid rgba(160,105,42,.15)', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem' }}>Report Detail</h2>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-faint)', fontSize: '1.2rem' }}>✕</button>
            </div>
            {[
              ['Staff Member',  selected.staff?.name || '—'],
              ['Report Date',   fmtDate(selected.report_date)],
              ['Total Orders',  selected.total_orders],
              ['Total Sales',   `₱${Number(selected.total_sales).toFixed(2)}`],
              ['Submitted At',  fmtDateTime(selected.created_at)],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '.6rem 0', borderBottom: '1px solid rgba(160,105,42,.07)', fontSize: '.85rem' }}>
                <span style={{ color: 'var(--text-faint)' }}>{k}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
            {selected.notes && (
              <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(201,168,76,.05)', border: '1px solid rgba(201,168,76,.1)' }}>
                <p style={{ fontSize: '.68rem', letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: '.4rem' }}>Notes</p>
                <p style={{ fontSize: '.85rem', lineHeight: 1.65, color: 'var(--text-body)' }}>{selected.notes}</p>
              </div>
            )}
            <button onClick={() => setSelected(null)} className="btn-gold" style={{ width: '100%', justifyContent: 'center', marginTop: '1.5rem' }}>Close</button>
          </div>
        </div>
      )}
    </div>
  )
}
