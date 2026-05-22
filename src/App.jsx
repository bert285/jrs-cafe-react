import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'

// Layouts
import CustomerLayout from './layouts/CustomerLayout'
import AdminLayout    from './layouts/AdminLayout'

// Guards
import ProtectedRoute  from './components/shared/ProtectedRoute'
import AdminRoute      from './components/shared/AdminRoute'
import StaffRoute      from './components/shared/StaffRoute'

// Customer Pages
import HomePage        from './pages/customer/HomePage'
import MenuPage        from './pages/customer/MenuPage'
import OrderPage       from './pages/customer/OrderPage'
import OrderSuccessPage from './pages/customer/OrderSuccessPage'
import TrackPage       from './pages/customer/TrackPage'
import ReservePage     from './pages/customer/ReservePage'
import ReviewPage      from './pages/customer/ReviewPage'
import LoginPage       from './pages/customer/LoginPage'
import AccountPage       from './pages/customer/AccountPage'
import AdminSalesReport  from './pages/admin/AdminSalesReport'

// Admin Pages
import AdminLoginPage      from './pages/admin/AdminLoginPage'
import DashboardPage       from './pages/admin/DashboardPage'
import AdminOrdersPage     from './pages/admin/AdminOrdersPage'
import AdminOrderDetail    from './pages/admin/AdminOrderDetail'
import AdminProductsPage   from './pages/admin/AdminProductsPage'
import AdminReservations   from './pages/admin/AdminReservations'
import AdminReviews        from './pages/admin/AdminReviews'
import AdminStaff          from './pages/admin/AdminStaff'
import StaffDashboard      from './pages/admin/StaffDashboard'
import StaffSalesReport    from './pages/admin/StaffSalesReport'

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>
          {/* ── PUBLIC CUSTOMER ROUTES ── */}
          <Route element={<CustomerLayout />}>
            <Route path="/"              element={<HomePage />} />
            <Route path="/menu"          element={<ProtectedRoute><MenuPage /></ProtectedRoute>} />
            <Route path="/order"         element={<OrderPage />} />
            <Route path="/order/success" element={<OrderSuccessPage />} />
            <Route path="/track"         element={<TrackPage />} />
            <Route path="/reserve"       element={<ReservePage />} />
            <Route path="/review"        element={<ReviewPage />} />
            <Route path="/login"         element={<LoginPage />} />
            <Route path="/account"      element={<AccountPage />} />
          </Route>

          {/* ── ADMIN LOGIN (standalone, no layout) ── */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* ── ADMIN PROTECTED ROUTES ── */}
          <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
            <Route index                   element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard"        element={<DashboardPage />} />
            <Route path="orders"           element={<AdminOrdersPage />} />
            <Route path="orders/:id"       element={<AdminOrderDetail />} />
            <Route path="products"         element={<AdminProductsPage />} />
            <Route path="reservations"     element={<AdminReservations />} />
            <Route path="reviews"          element={<AdminReviews />} />
            <Route path="staff"            element={<AdminRoute><AdminStaff /></AdminRoute>} />
            <Route path="sales-reports"      element={<AdminRoute><AdminSalesReport /></AdminRoute>} />
          </Route>

          {/* ── STAFF ROUTES ── */}
          <Route path="/staff" element={<StaffRoute><AdminLayout isStaff /></StaffRoute>}>
            <Route index               element={<Navigate to="/staff/dashboard" replace />} />
            <Route path="dashboard"    element={<StaffDashboard />} />
            <Route path="orders"       element={<AdminOrdersPage />} />
            <Route path="orders/:id"   element={<AdminOrderDetail />} />
            <Route path="reservations" element={<AdminReservations />} />
            <Route path="sales-report" element={<StaffSalesReport />} />
          </Route>

          {/* ── FALLBACK ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </CartProvider>
    </AuthProvider>
  )
}
