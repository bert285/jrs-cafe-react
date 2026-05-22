import { useState, useEffect } from 'react'
import { FiPlus, FiTrash2, FiEdit2, FiX, FiEye, FiEyeOff } from 'react-icons/fi'
import { staffService } from '../../services/api'
import toast from 'react-hot-toast'

const EMPTY_FORM = { name: '', username: '', email: '', password: '', contact: '' }

export default function AdminStaff() {
  const [staff,      setStaff]      = useState([])
  const [loading,    setLoading]    = useState(true)
  const [showForm,   setShowForm]   = useState(false)
  const [editing,    setEditing]    = useState(null)
  const [form,       setForm]       = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [showPwd,    setShowPwd]    = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    const data = await staffService.getAll().catch(() => [])
    setStaff(data)
    setLoading(false)
  }

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setShowPwd(false)
    setShowForm(true)
  }

  const openEdit = (s) => {
    setEditing(s)
    setForm({ name: s.name, username: s.username || '', email: s.email, password: '', contact: s.contact || '' })
    setShowPwd(false)
    setShowForm(true)
  }

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.name.trim())  { toast.error('Full name is required.'); return }
    if (!form.email.trim()) { toast.error('Email is required.'); return }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(form.email.trim())) {
      toast.error('Please enter a valid email address.'); return
    }

    setSubmitting(true)
    try {
      if (editing) {
        const updates = {
          name:     form.name.trim(),
          username: form.username.trim() || null,
          contact:  form.contact.trim() || null,
        }
        const updated = await staffService.update(editing.id, updates)
        setStaff(prev => prev.map(s => s.id === editing.id ? { ...s, ...updated } : s))
        toast.success('Staff member updated!')
      } else {
        const payload = {
          name:     form.name.trim(),
          username: form.username.trim() || null,
          email:    form.email.trim(),
          password: form.password,
          contact:  form.contact.trim() || null,
        }
        const created = await staffService.create(payload)
        setStaff(prev => [...prev, created])
        toast.success('Staff member created!')
      }
      setShowForm(false)
    } catch (err) {
      console.error('Staff error:', err)
      toast.error(err.message || 'Failed to save staff member.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Remove staff member "${name}"? This cannot be undone.`)) return
    try {
      await staffService.delete(id)
      setStaff(prev => prev.filter(s => s.id !== id))
      toast.success('Staff member removed.')
    } catch {
      toast.error('Failed to remove staff member.')
    }
  }

  const inputStyle = {
    width: '100%', padding: '.75rem 1rem',
    border: '1px solid rgba(160,105,42,.25)',
    background: 'var(--warm-white)',
    fontFamily: 'Jost, sans-serif', fontSize: '.88rem',
    color: 'var(--text-body)', outline: 'none',
    transition: 'border-color .2s',
  }

  const labelStyle = {
    display: 'block', fontSize: '.68rem',
    letterSpacing: '.14em', textTransform: 'uppercase',
    color: 'var(--text-muted)', marginBottom: '.4rem',
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem' }}>Staff Management</h1>
          <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: '.2rem' }}>
            {staff.length} staff member{staff.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={openCreate} className="btn-gold" style={{ padding: '.5rem 1.1rem', display: 'flex', alignItems: 'center', gap: '.4rem' }}>
          <FiPlus size={15} /> Add Staff
        </button>
      </div>

      {/* Staff Cards */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <div className="spinner" />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
          {staff.map(s => (
            <div key={s.id} className="card-warm" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--gold), var(--bronze))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', fontWeight: 600,
                  color: 'var(--ink)', flexShrink: 0,
                }}>
                  {s.name[0].toUpperCase()}
                </div>
                <div>
                  <p style={{ fontWeight: 500, fontSize: '.92rem' }}>{s.name}</p>
                  <p style={{ fontSize: '.72rem', color: 'var(--bronze)', letterSpacing: '.1em', textTransform: 'uppercase' }}>Staff</p>
                </div>
              </div>

              <div>
                {[
                  ['Email',    s.email],
                  ...(s.username ? [['Username', s.username]] : []),
                  ...(s.contact  ? [['Contact',  s.contact]]  : []),
                  ['Joined', new Date(s.created_at).toLocaleDateString('en-PH', { year: 'numeric', month: 'long' })],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '.3rem 0', fontSize: '.78rem', borderBottom: '1px solid rgba(160,105,42,.06)' }}>
                    <span style={{ color: 'var(--text-faint)' }}>{label}</span>
                    <span style={{ color: 'var(--text-body)' }}>{value}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '.5rem', marginTop: '1rem' }}>
                <button onClick={() => openEdit(s)} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.3rem', padding: '.5rem', border: '1px solid rgba(160,105,42,.25)', background: 'transparent', cursor: 'pointer', fontSize: '.72rem', color: 'var(--text-muted)' }}>
                  <FiEdit2 size={13} /> Edit
                </button>
                <button onClick={() => handleDelete(s.id, s.name)} style={{ padding: '.5rem .75rem', border: '1px solid rgba(239,68,68,.2)', background: 'transparent', cursor: 'pointer', color: '#ef4444' }}>
                  <FiTrash2 size={13} />
                </button>
              </div>
            </div>
          ))}

          {staff.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-faint)' }}>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', marginBottom: '.75rem' }}>No staff members yet.</p>
              <button onClick={openCreate} className="btn-gold">Add First Staff Member</button>
            </div>
          )}
        </div>
      )}

      {/* ── FORM MODAL ── */}
      {showForm && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 500, background: 'rgba(13,9,5,.7)', backdropFilter: 'blur(4px)', overflowY: 'auto', padding: '2rem 1rem' }}
          onClick={e => { if (e.target === e.currentTarget) setShowForm(false) }}
        >
          <div style={{ background: 'var(--warm-white)', width: '100%', maxWidth: 480, border: '1px solid rgba(160,105,42,.15)', padding: '2rem', margin: '0 auto' }}>

            {/* Modal header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem' }}>
                {editing ? 'Edit Staff Member' : 'Add Staff Member'}
              </h2>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-faint)' }}>
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

              {/* Full Name */}
              <div>
                <label style={labelStyle}>Full Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={handleChange('name')}
                  placeholder="e.g. Juan dela Cruz"
                  required
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'var(--gold)'}
                  onBlur={e  => e.target.style.borderColor = 'rgba(160,105,42,.25)'}
                />
              </div>

              {/* Username */}
              <div>
                <label style={labelStyle}>Username (optional)</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={handleChange('username')}
                  placeholder="e.g. juan123"
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'var(--gold)'}
                  onBlur={e  => e.target.style.borderColor = 'rgba(160,105,42,.25)'}
                />
              </div>

              {/* Email — disabled when editing */}
              <div>
                <label style={labelStyle}>Email *</label>
                <input
                  type="text"
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="e.g. juan@gmail.com"
                  autoComplete="off"
                  disabled={!!editing}
                  style={{
                    ...inputStyle,
                    opacity: editing ? .6 : 1,
                    cursor:  editing ? 'not-allowed' : 'text',
                    background: editing ? 'rgba(160,105,42,.05)' : 'var(--warm-white)',
                  }}
                  onFocus={e => { if (!editing) e.target.style.borderColor = 'var(--gold)' }}
                  onBlur={e  => { if (!editing) e.target.style.borderColor = 'rgba(160,105,42,.25)' }}
                />
                {editing && (
                  <p style={{ fontSize: '.68rem', color: 'var(--text-faint)', marginTop: '.25rem' }}>
                    Email cannot be changed after account creation.
                  </p>
                )}
              </div>

              {/* Contact */}
              <div>
                <label style={labelStyle}>Contact Number (optional)</label>
                <input
                  type="text"
                  value={form.contact}
                  onChange={handleChange('contact')}
                  placeholder="e.g. 09XXXXXXXXX"
                  maxLength={11}
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'var(--gold)'}
                  onBlur={e  => e.target.style.borderColor = 'rgba(160,105,42,.25)'}
                />
              </div>

              {/* Password — only shown when creating */}
              {!editing && (
                <div>
                  <label style={labelStyle}>Password *</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={form.password}
                      onChange={handleChange('password')}
                      placeholder="Enter password"
                      autoComplete="new-password"
                      style={{ ...inputStyle, paddingRight: 44 }}
                      onFocus={e => e.target.style.borderColor = 'var(--gold)'}
                      onBlur={e  => e.target.style.borderColor = 'rgba(160,105,42,.25)'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd(v => !v)}
                      style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-faint)', padding: 4 }}
                    >
                      {showPwd ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                    </button>
                  </div>
                  <p style={{ fontSize: '.68rem', color: 'var(--text-faint)', marginTop: '.3rem' }}>
                    This creates a Supabase auth account for the staff member.
                  </p>
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end', marginTop: '.5rem' }}>
                <button type="button" onClick={() => setShowForm(false)} className="btn-outline">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-gold"
                  style={{ opacity: submitting ? .6 : 1, cursor: submitting ? 'not-allowed' : 'pointer' }}
                >
                  {submitting ? 'Saving…' : editing ? 'Update Staff' : 'Create Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
