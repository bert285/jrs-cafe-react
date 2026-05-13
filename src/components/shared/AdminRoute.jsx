import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function AdminRoute({ children }) {
  const { user, profile, loading } = useAuth()

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--ink)' }}>
      <div className="spinner" />
    </div>
  )

  if (!user || profile?.role !== 'admin') {
    return <Navigate to="/admin/login" replace />
  }
  return children
}
