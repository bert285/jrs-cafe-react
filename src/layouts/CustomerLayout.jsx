import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { FiShoppingCart, FiMenu, FiX, FiUser, FiLogOut } from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function CustomerLayout() {
  const { count }             = useCart()
  const { user, signOut }     = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const navItems = [
    { to: '/',       label: 'Home' },
    { to: '/menu',   label: 'Menu' },
    { to: '/order',  label: 'Order' },
    { to: '/reserve',label: 'Reserve' },
    { to: '/track',  label: 'Track' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--vellum)' }}>

      {/* ── TOP BAR ── */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
        height: 64,
        background: scrolled ? 'rgba(13,9,5,.96)' : 'rgba(13,9,5,.9)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(201,168,76,.14)',
        display: 'flex', alignItems: 'center',
        padding: '0 1.5rem',
        transition: 'background 0.3s ease',
      }}>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMenuOpen(v => !v)}
          style={{ background: 'none', border: 'none', color: 'var(--gold)', cursor: 'pointer', padding: '8px', marginRight: '8px' }}
          className="lg:hidden"
          aria-label="Toggle menu"
        >
          {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '.7rem', textDecoration: 'none', flexShrink: 0 }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--gold), var(--bronze))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1rem', fontWeight: 700, color: 'var(--ink)',
            fontFamily: 'Cormorant Garamond, serif',
          }}>J</div>
          <span style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '1.4rem', fontWeight: 600, fontStyle: 'italic',
            color: 'var(--gold)', letterSpacing: '.06em',
          }}>JR's Cafe</span>
          <span style={{ width: 1, height: 20, background: 'rgba(201,168,76,.25)', margin: '0 .6rem' }} className="hidden sm:block" />
          <span style={{ fontSize: '.6rem', fontWeight: 300, letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--text-faint)' }} className="hidden sm:block">
            Calape's Finest
          </span>
        </Link>

        {/* Desktop nav */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '.25rem', marginLeft: 'auto', marginRight: '1rem' }} className="hidden lg:flex">
          {navItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => ({
                padding: '.4rem .9rem',
                fontSize: '.72rem',
                fontWeight: 400,
                letterSpacing: '.18em',
                textTransform: 'uppercase',
                textDecoration: 'none',
                color: isActive ? 'var(--gold)' : 'rgba(253,250,244,.65)',
                borderBottom: isActive ? '1px solid var(--gold)' : '1px solid transparent',
                transition: 'color .2s, border-color .2s',
              })}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginLeft: 'auto' }} className="lg:ml-0">
          <Link to="/order" style={{ position: 'relative', textDecoration: 'none', padding: '8px', color: 'rgba(253,250,244,.8)' }}>
            <FiShoppingCart size={20} />
            {count > 0 && (
              <span style={{
                position: 'absolute', top: 2, right: 2,
                width: 16, height: 16,
                background: 'var(--gold)',
                borderRadius: '50%',
                fontSize: '.6rem', fontWeight: 600,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--ink)',
              }}>{count}</span>
            )}
          </Link>

          {user ? (
            <button
              onClick={handleSignOut}
              style={{ background: 'none', border: 'none', color: 'rgba(253,250,244,.6)', cursor: 'pointer', padding: '8px' }}
              title="Sign out"
            >
              <FiLogOut size={18} />
            </button>
          ) : (
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <button style={{
                background: 'transparent',
                border: '1px solid rgba(201,168,76,.35)',
                color: 'var(--gold)',
                padding: '.35rem .9rem',
                fontSize: '.68rem',
                letterSpacing: '.15em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                transition: 'all .2s',
              }}>Login</button>
            </Link>
          )}
        </div>
      </header>

      {/* ── MOBILE NAV DRAWER ── */}
      {menuOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 190,
            background: 'rgba(13,9,5,.95)',
            display: 'flex', flexDirection: 'column',
            padding: '80px 2rem 2rem',
          }}
          onClick={() => setMenuOpen(false)}
        >
          {navItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMenuOpen(false)}
              style={({ isActive }) => ({
                display: 'block',
                padding: '1rem 0',
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '2rem', fontWeight: 400,
                letterSpacing: '.05em',
                textDecoration: 'none',
                color: isActive ? 'var(--gold)' : 'rgba(253,250,244,.7)',
                borderBottom: '1px solid rgba(201,168,76,.1)',
              })}
            >
              {label}
            </NavLink>
          ))}
        </div>
      )}

      {/* ── PAGE CONTENT ── */}
      <main style={{ paddingTop: 64 }}>
        <Outlet />
      </main>

      {/* ── FOOTER ── */}
      <footer style={{
        background: 'var(--ink)',
        padding: '3rem 1.5rem',
        borderTop: '1px solid rgba(201,168,76,.12)',
        marginTop: '4rem',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: 'var(--gold)', fontStyle: 'italic' }}>JR's Cafe</p>
            <p style={{ fontSize: '.75rem', color: 'var(--text-faint)', marginTop: '.4rem', letterSpacing: '.12em', textTransform: 'uppercase' }}>Calape's Finest Since 2020</p>
          </div>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            {navItems.map(({ to, label }) => (
              <Link key={to} to={to} style={{ fontSize: '.72rem', color: 'rgba(253,250,244,.5)', letterSpacing: '.15em', textTransform: 'uppercase', textDecoration: 'none' }}>
                {label}
              </Link>
            ))}
          </div>
        </div>
        <div style={{ maxWidth: 1100, margin: '2rem auto 0', borderTop: '1px solid rgba(201,168,76,.08)', paddingTop: '1.5rem' }}>
          <p style={{ fontSize: '.68rem', color: 'var(--text-faint)', letterSpacing: '.1em' }}>
            © {new Date().getFullYear()} JR's Cafe. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
