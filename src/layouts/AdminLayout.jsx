import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import {
  FiGrid, FiShoppingBag, FiPackage, FiCalendar,
  FiStar, FiUsers, FiLogOut, FiMenu, FiX,
  FiFileText, FiSettings, FiChevronRight,
} from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { ordersService } from '../services/orders'
import { reservationsService } from '../services/reservations'
import { reviewsService } from '../services/api'


function useIsMobile() {
  const [m, setM] = useState(window.innerWidth <= 1024)
  useEffect(() => {
    const fn = () => setM(window.innerWidth <= 1024)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return m
}

export default function AdminLayout({ isStaff = false }) {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifs, setNotifs] = useState({ orders: 0, reviews: 0, reservations: 0 })

  const isAdmin = profile?.role === 'admin'
  const base = isStaff && !isAdmin ? '/staff' : '/admin'

  // Fetch notification counts
  useEffect(() => {
    const fetchNotifs = async () => {
      const [orders, reviews, reservations] = await Promise.all([
        ordersService.countUnread().catch(() => 0),
        reviewsService.countUnread().catch(() => 0),
        reservationsService.countUnread().catch(() => 0),
      ])
      setNotifs({ orders, reviews, reservations })
    }
    fetchNotifs()
    const interval = setInterval(fetchNotifs, 30000)
    return () => clearInterval(interval)
  }, [])

  const adminLinks = [
    { to: `${base}/dashboard`,    icon: FiGrid,       label: 'Dashboard',    notif: 0 },
    { to: `${base}/orders`,       icon: FiShoppingBag, label: 'Orders',      notif: notifs.orders },
    { to: `${base}/products`,     icon: FiPackage,    label: 'Products',     notif: 0 },
    { to: `${base}/reservations`, icon: FiCalendar,   label: 'Reservations', notif: notifs.reservations },
    { to: `${base}/reviews`,      icon: FiStar,       label: 'Reviews',      notif: notifs.reviews },
    ...(isAdmin ? [{ to: '/admin/staff', icon: FiUsers, label: 'Staff', notif: 0 }] : []),
    ...(isAdmin ? [{ to: '/admin/sales-reports', icon: FiFileText, label: 'Sales Reports', notif: 0 }] : []),
  ]

  const staffLinks = [
    { to: '/staff/dashboard',    icon: FiGrid,        label: 'Dashboard',    notif: 0 },
    { to: '/staff/orders',       icon: FiShoppingBag, label: 'Orders',       notif: notifs.orders },
    { to: '/staff/reservations', icon: FiCalendar,    label: 'Reservations', notif: notifs.reservations },
    { to: '/staff/sales-report', icon: FiFileText,    label: 'Sales Report', notif: 0 },
  ]

  const links = (isAdmin) ? adminLinks : staffLinks

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin/login')
  }

  const Sidebar = () => (
    <aside style={{
      width: 240,
      background: 'var(--deep)',
      borderRight: '1px solid rgba(201,168,76,.1)',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'fixed',
      top: 0, left: 0,
      zIndex: 100,
      transform: !isMobile || sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
      transition: 'transform .3s ease',
    }}>
      {/* Logo */}
      <div style={{
        padding: '1.5rem 1.25rem',
        borderBottom: '1px solid rgba(201,168,76,.1)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div>
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: 'var(--gold)', fontStyle: 'italic' }}>JR's Cafe</p>
          <p style={{ fontSize: '.6rem', color: 'var(--text-faint)', letterSpacing: '.18em', textTransform: 'uppercase', marginTop: 2 }}>
            {isAdmin ? 'Admin Panel' : 'Staff Panel'}
          </p>
        </div>
        <button onClick={() => setSidebarOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer' }} style={{ display: isMobile ? "flex" : "none" }}>
          <FiX size={18} />
        </button>
      </div>

      {/* User info */}
      <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid rgba(201,168,76,.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--gold), var(--bronze))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '.9rem', fontWeight: 600, color: 'var(--ink)',
          }}>
            {(profile?.full_name || profile?.email || 'A')[0].toUpperCase()}
          </div>
          <div>
            <p style={{ fontSize: '.78rem', color: 'var(--vellum)', fontWeight: 500 }}>
              {profile?.full_name || 'Admin'}
            </p>
            <p style={{ fontSize: '.65rem', color: 'var(--text-faint)', textTransform: 'capitalize', letterSpacing: '.1em' }}>
              {profile?.role || 'admin'}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '.75rem 0', overflowY: 'auto' }}>
        {links.map(({ to, icon: Icon, label, notif }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={16} />
            <span style={{ flex: 1, fontSize: '.8rem', letterSpacing: '.06em' }}>{label}</span>
            {notif > 0 && (
              <span style={{
                background: 'var(--gold)', color: 'var(--ink)',
                borderRadius: '10px', padding: '1px 7px',
                fontSize: '.6rem', fontWeight: 700,
              }}>{notif}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Sign out */}
      <div style={{ padding: '1rem', borderTop: '1px solid rgba(201,168,76,.08)' }}>
        <button
          onClick={handleSignOut}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: '.75rem',
            padding: '.75rem 1rem',
            background: 'rgba(239,68,68,.08)',
            border: '1px solid rgba(239,68,68,.15)',
            color: 'rgba(252,165,165,.8)',
            cursor: 'pointer', fontSize: '.78rem',
            letterSpacing: '.06em',
            transition: 'all .2s',
          }}
        >
          <FiLogOut size={15} />
          Sign Out
        </button>
      </div>
    </aside>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--parchment)' }}>
      {/* Desktop sidebar — always visible */}
      <div style={{ width: 240, flexShrink: 0, display: isMobile ? "none" : "block" }}>
        <Sidebar />
      </div>

      {/* Mobile sidebar + overlay */}
      <div style={{ display: isMobile ? "block" : "none" }}>
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(13,9,5,.6)', zIndex: 99 }}
          />
        )}
        <Sidebar />
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        {/* Top bar */}
        <header style={{
          height: 56,
          background: 'var(--warm-white)',
          borderBottom: '1px solid rgba(160,105,42,.12)',
          display: 'flex', alignItems: 'center',
          padding: '0 1.5rem',
          position: 'sticky', top: 0, zIndex: 50,
          gap: '1rem',
        }}>
          <button
            onClick={() => setSidebarOpen(true)}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4, display: isMobile ? 'flex' : 'none' }}
          >
            <FiMenu size={20} />
          </button>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: '.72rem', color: 'var(--text-faint)', letterSpacing: '.1em' }}>
            {new Date().toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </header>

        {/* Page */}
        <main style={{ flex: 1, padding: '1.5rem', maxWidth: 1400, width: '100%', margin: '0 auto' }}>
          <div className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
