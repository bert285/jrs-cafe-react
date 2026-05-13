import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

/* ── Generic protected route (must be logged in) ── */
export default function ProtectedRoute({ children, redirectTo = '/login' }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--vellum)' }}>
      <div className="spinner" />
    </div>
  )

  if (!user) return <Navigate to={redirectTo} state={{ from: location }} replace />
  return children
}
