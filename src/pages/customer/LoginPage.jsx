import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [tab, setTab] = useState('login')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', full_name: '' })
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (tab === 'login') {
        await signIn(form.email, form.password)
        toast.success('Welcome back!')
        navigate('/')
      } else {
        if (!form.full_name) { toast.error('Please enter your name.'); return }
        await signUp(form.email, form.password, form.full_name)
        toast.success('Account created! Check your email to verify.')
        setTab('login')
      }
    } catch (err) {
      toast.error(err.message || 'Authentication failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-enter" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.5rem' }}>
      <div style={{ maxWidth: 420, width: '100%' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', color: 'var(--bronze)', fontStyle: 'italic' }}>JR's Cafe</p>
          <p style={{ fontSize: '.68rem', color: 'var(--text-faint)', letterSpacing: '.2em', textTransform: 'uppercase', marginTop: '.25rem' }}>Customer Portal</p>
        </div>

        {/* Tab toggle */}
        <div style={{ display: 'flex', marginBottom: '2rem', border: '1px solid rgba(160,105,42,.2)' }}>
          {['login', 'signup'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: '.75rem',
              background: tab === t ? 'var(--gold)' : 'transparent',
              color: tab === t ? 'var(--ink)' : 'var(--text-muted)',
              border: 'none', cursor: 'pointer',
              fontSize: '.72rem', letterSpacing: '.15em', textTransform: 'uppercase',
              transition: 'all .2s',
            }}>
              {t === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {tab === 'signup' && (
            <div>
              <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Full Name</label>
              <input name="full_name" value={form.full_name} onChange={handleChange} className="input-warm" placeholder="Your name" required />
            </div>
          )}
          <div>
            <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} className="input-warm" placeholder="you@email.com" required />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} className="input-warm" placeholder="••••••••" required minLength={6} />
          </div>

          <button type="submit" disabled={loading} className="btn-gold" style={{ marginTop: '.5rem', justifyContent: 'center', opacity: loading ? .6 : 1 }}>
            {loading ? 'Please wait…' : tab === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '.78rem', color: 'var(--text-faint)' }}>
          Are you admin or staff?{' '}
          <Link to="/admin/login" style={{ color: 'var(--bronze)', textDecoration: 'none' }}>Login here →</Link>
        </p>
      </div>
    </div>
  )
}
