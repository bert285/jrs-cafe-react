import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { FiShoppingCart, FiMenu, FiX, FiUser, FiLogOut, FiHome, FiBook, FiCalendar, FiMapPin } from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768)
  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth <= 768)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return isMobile
}

export default function CustomerLayout() {
  const { count }               = useCart()
  const { user, signOut }       = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const isMobile                = useIsMobile()
  const navigate                = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { if (!isMobile) setMenuOpen(false) }, [isMobile])

  const handleSignOut = async () => { await signOut(); navigate('/') }

  const navItems = [
    { to: '/',        label: 'Home',       icon: FiHome },
    { to: '/menu',    label: 'Menu',       icon: FiBook },
    { to: '/order',   label: 'Order',      icon: FiShoppingCart },
    { to: '/reserve', label: 'Reserve',    icon: FiCalendar },
    { to: '/track',   label: 'Track',      icon: FiMapPin },
    { to: '/account', label: 'My Account', icon: FiUser },
  ]

  const mobileNav = navItems.slice(0, 5)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--vellum)' }}>

      {/* TOP BAR */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200, height: 64,
        background: scrolled ? 'rgba(13,9,5,.97)' : 'rgba(13,9,5,.92)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(201,168,76,.14)',
        display: 'flex', alignItems: 'center', padding: '0 1rem',
        transition: 'background 0.3s ease',
      }}>

        {isMobile && (
          <button onClick={() => setMenuOpen(v => !v)}
            style={{ background: 'none', border: 'none', color: 'var(--gold)', cursor: 'pointer', padding: '8px', marginRight: '4px', flexShrink: 0 }}>
            {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        )}

        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '.6rem', textDecoration: 'none', flexShrink: 0 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--gold), var(--bronze))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 700, color: 'var(--ink)', fontFamily: 'Cormorant Garamond, serif' }}>J</div>
          <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: isMobile ? '1.2rem' : '1.4rem', fontWeight: 600, fontStyle: 'italic', color: 'var(--gold)', letterSpacing: '.06em' }}>JR's Cafe</span>
          {!isMobile && (
            <>
              <span style={{ width: 1, height: 20, background: 'rgba(201,168,76,.25)', margin: '0 .5rem' }} />
              <span style={{ fontSize: '.6rem', fontWeight: 300, letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>Calape's Finest</span>
            </>
          )}
        </Link>

        {!isMobile && (
          <nav style={{ display: 'flex', alignItems: 'center', gap: '.1rem', marginLeft: 'auto', marginRight: '1rem' }}>
            {navItems.map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === '/'}
                style={({ isActive }) => ({
                  padding: '.4rem .75rem', fontSize: '.7rem', fontWeight: 400,
                  letterSpacing: '.14em', textTransform: 'uppercase', textDecoration: 'none',
                  color: isActive ? 'var(--gold)' : 'rgba(253,250,244,.65)',
                  borderBottom: isActive ? '1px solid var(--gold)' : '1px solid transparent',
                  transition: 'color .2s',
                })}
              >{label}</NavLink>
            ))}
          </nav>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '.25rem', marginLeft: isMobile ? 'auto' : 0 }}>
          <Link to="/order" style={{ position: 'relative', textDecoration: 'none', padding: '8px', color: 'rgba(253,250,244,.8)', display: 'flex' }}>
            <FiShoppingCart size={20} />
            {count > 0 && (
              <span style={{ position: 'absolute', top: 2, right: 2, width: 16, height: 16, background: 'var(--gold)', borderRadius: '50%', fontSize: '.6rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink)' }}>{count}</span>
            )}
          </Link>
          {user ? (
            <>
              <Link to="/account" style={{ textDecoration: 'none', padding: '8px', color: 'rgba(253,250,244,.8)', display: 'flex' }} title="My Account"><FiUser size={18} /></Link>
              <button onClick={handleSignOut} style={{ background: 'none', border: 'none', color: 'rgba(253,250,244,.5)', cursor: 'pointer', padding: '8px', display: 'flex' }} title="Sign out"><FiLogOut size={18} /></button>
            </>
          ) : (
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <button style={{ background: 'transparent', border: '1px solid rgba(201,168,76,.35)', color: 'var(--gold)', padding: '.3rem .75rem', fontSize: '.65rem', letterSpacing: '.14em', textTransform: 'uppercase', cursor: 'pointer' }}>Login</button>
            </Link>
          )}
        </div>
      </header>

      {/* MOBILE DRAWER */}
      {menuOpen && isMobile && (
        <div onClick={() => setMenuOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 190, background: 'rgba(13,9,5,.97)', display: 'flex', flexDirection: 'column', padding: '80px 2rem 2rem', overflowY: 'auto' }}>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenuOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 0',
                fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', fontWeight: 400,
                textDecoration: 'none', color: isActive ? 'var(--gold)' : 'rgba(253,250,244,.7)',
                borderBottom: '1px solid rgba(201,168,76,.1)',
              })}
            >
              <Icon size={20} style={{ opacity: .7 }} />
              {label}
            </NavLink>
          ))}
          {user && (
            <button onClick={() => { handleSignOut(); setMenuOpen(false) }}
              style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1.5rem', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#ef4444', padding: '1rem 0' }}>
              <FiLogOut size={18} /> Sign Out
            </button>
          )}
        </div>
      )}

      {/* PAGE CONTENT */}
      <main style={{ paddingTop: 64, paddingBottom: isMobile ? 64 : 0 }}>
        <Outlet />
      </main>

      {/* MOBILE BOTTOM TAB BAR */}
      {isMobile && (
        <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 200, height: 60, background: 'rgba(13,9,5,.97)', backdropFilter: 'blur(16px)', borderTop: '1px solid rgba(201,168,76,.14)', display: 'flex', alignItems: 'stretch' }}>
          {mobileNav.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'}
              style={({ isActive }) => ({ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '.15rem', textDecoration: 'none', color: isActive ? 'var(--gold)' : 'rgba(253,250,244,.38)', fontSize: '.5rem', letterSpacing: '.06em', textTransform: 'uppercase', transition: 'color .2s', position: 'relative' })}
            >
              {({ isActive }) => (
                <>
                  {isActive && <span style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 28, height: 2, background: 'var(--gold)', borderRadius: '0 0 2px 2px' }} />}
                  <Icon size={17} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      )}

      {/* FOOTER desktop only */}
      {!isMobile && (
        <footer style={{ background: 'var(--ink)', padding: '3rem 1.5rem', borderTop: '1px solid rgba(201,168,76,.12)', marginTop: '4rem' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'space-between' }}>
            <div>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: 'var(--gold)', fontStyle: 'italic' }}>JR's Cafe</p>
              <p style={{ fontSize: '.75rem', color: 'var(--text-faint)', marginTop: '.4rem', letterSpacing: '.12em', textTransform: 'uppercase' }}>Calape's Finest Since 2020</p>
            </div>
            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
              {navItems.map(({ to, label }) => (
                <Link key={to} to={to} style={{ fontSize: '.72rem', color: 'rgba(253,250,244,.5)', letterSpacing: '.15em', textTransform: 'uppercase', textDecoration: 'none' }}>{label}</Link>
              ))}
            </div>
          </div>
          <div style={{ maxWidth: 1100, margin: '2rem auto 0', borderTop: '1px solid rgba(201,168,76,.08)', paddingTop: '1.5rem' }}>
            <p style={{ fontSize: '.68rem', color: 'var(--text-faint)', letterSpacing: '.1em' }}>© {new Date().getFullYear()} JR's Cafe. All rights reserved.</p>
          </div>
        </footer>
      )}
    </div>
  )
}
