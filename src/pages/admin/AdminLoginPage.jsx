import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../services/supabase'
import toast from 'react-hot-toast'

// Resolve username → email for admin/staff login
// Checks staff table (has username) and profiles table (email match)
async function resolveEmail(identifier) {
  if (identifier.includes('@')) return identifier

  // Look up username in staff table first
  const { data: staffRow } = await supabase
    .from('staff')
    .select('email')
    .eq('username', identifier.trim())
    .single()
  if (staffRow?.email) return staffRow.email

  // Fallback: check profiles table by username (for admin accounts)
  const { data: profileRow } = await supabase
    .from('profiles')
    .select('email')
    .eq('username', identifier.trim())
    .single()
  if (profileRow?.email) return profileRow.email

  throw new Error('No account found with that username.')
}

export default function AdminLoginPage() {
  const [form, setForm]       = useState({ identifier: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { signIn }            = useAuth()
  const navigate              = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const email  = await resolveEmail(form.identifier)
      const data   = await signIn(email, form.password)
      const userId = data?.user?.id

      if (!userId) throw new Error('Could not get user after login.')

      const { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single()

      if (profileErr || !profile) {
        toast.error('Account has no role assigned. Contact your administrator.')
        await supabase.auth.signOut()
        return
      }

      if (profile.role === 'customer') {
        toast.error('You do not have permission to access the admin panel.')
        await supabase.auth.signOut()
        return
      }

      toast.success('Welcome back!')
      await new Promise(r => setTimeout(r, 300))

      if (profile.role === 'admin') navigate('/admin/dashboard')
      else if (profile.role === 'staff') navigate('/staff/dashboard')
      else navigate('/admin/dashboard')

    } catch (err) {
      console.error('Login error:', err)
      toast.error(err.message || 'Invalid credentials.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%', padding: '.75rem 1rem',
    background: 'rgba(253,250,244,.06)',
    border: '1px solid rgba(201,168,76,.2)',
    color: 'var(--vellum)',
    fontFamily: 'Jost, sans-serif', fontSize: '.88rem',
    outline: 'none',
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
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '1.6rem', fontWeight: 700, color: 'var(--ink)',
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

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '.65rem', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: '.5rem' }}>
                Email or Username
              </label>
              <input
                type="text"
                value={form.identifier}
                onChange={e => setForm(p => ({ ...p, identifier: e.target.value }))}
                placeholder="admin@gmail.com or username"
                autoComplete="username"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--gold)'}
                onBlur={e  => e.target.style.borderColor = 'rgba(201,168,76,.2)'}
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
                placeholder="••••••••"
                autoComplete="current-password"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--gold)'}
                onBlur={e  => e.target.style.borderColor = 'rgba(201,168,76,.2)'}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '.5rem', padding: '.85rem',
                background: loading ? 'rgba(201,168,76,.5)' : 'var(--gold)',
                color: 'var(--ink)', border: 'none',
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
