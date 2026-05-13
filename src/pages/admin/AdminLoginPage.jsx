import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function AdminLoginPage() {
  const [form, setForm] = useState({ email: '', password: '', role: 'admin' })
  const [loading, setLoading] = useState(false)
  const { signIn, profile, user } = useAuth()
  const navigate = useNavigate()

  // Navigate after successful login and profile is loaded
  useEffect(() => {
    if (user && profile && !loading) {
      const role = profile?.role
      if (role === 'admin' || role === 'staff') {
        navigate(role === 'admin' ? '/admin/dashboard' : '/staff/dashboard')
      } else {
        toast.error('Access denied. Admin or staff role required.')
        navigate('/admin/login')
      }
    }
  }, [user, profile, loading, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await signIn(form.email, form.password)
    } catch (err) {
      toast.error(err.message || 'Invalid credentials.')
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg, var(--ink) 0%, var(--deep) 60%, #2a1508 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem',
    }}>
      <div style={{ maxWidth: 400, width: '100%' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--gold), var(--bronze))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem',
            fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', fontWeight: 700, color: 'var(--ink)',
          }}>J</div>
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', color: 'var(--gold)', fontStyle: 'italic' }}>JR's Cafe</p>
          <p style={{ fontSize: '.65rem', color: 'var(--text-faint)', letterSpacing: '.22em', textTransform: 'uppercase', marginTop: '.3rem' }}>
            Staff & Admin Portal
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(253,250,244,.04)',
          border: '1px solid rgba(201,168,76,.15)',
          padding: '2.5rem',
          backdropFilter: 'blur(10px)',
        }}>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: 'var(--vellum)', marginBottom: '2rem', textAlign: 'center' }}>
            Sign In
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '.65rem', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: '.5rem' }}>
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                required
                style={{
                  width: '100%', padding: '.75rem 1rem',
                  background: 'rgba(253,250,244,.06)',
                  border: '1px solid rgba(201,168,76,.2)',
                  color: 'var(--vellum)',
                  fontFamily: 'Jost, sans-serif', fontSize: '.88rem',
                  outline: 'none',
                }}
                placeholder="admin@jrscafe.com"
                onFocus={e => e.target.style.borderColor = 'var(--gold)'}
                onBlur={e => e.target.style.borderColor = 'rgba(201,168,76,.2)'}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '.65rem', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: '.5rem' }}>
                Password
              </label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                required
                style={{
                  width: '100%', padding: '.75rem 1rem',
                  background: 'rgba(253,250,244,.06)',
                  border: '1px solid rgba(201,168,76,.2)',
                  color: 'var(--vellum)',
                  fontFamily: 'Jost, sans-serif', fontSize: '.88rem',
                  outline: 'none',
                }}
                placeholder="••••••••"
                onFocus={e => e.target.style.borderColor = 'var(--gold)'}
                onBlur={e => e.target.style.borderColor = 'rgba(201,168,76,.2)'}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '.5rem',
                padding: '.85rem',
                background: loading ? 'rgba(201,168,76,.5)' : 'var(--gold)',
                color: 'var(--ink)',
                border: 'none',
                fontFamily: 'Jost, sans-serif',
                fontSize: '.72rem', letterSpacing: '.2em', textTransform: 'uppercase',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all .2s',
              }}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '.72rem', color: 'rgba(253,250,244,.3)' }}>
          Customer?{' '}
          <a href="/" style={{ color: 'var(--gold)', textDecoration: 'none' }}>Visit the cafe →</a>
        </p>
      </div>
    </div>
  )
}
