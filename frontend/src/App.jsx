import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'

// Auth pages
import Login from './pages/auth/Login.jsx'
import Register from './pages/auth/Register.jsx'

// Admin pages
import AdminLayout from './components/layout/AdminLayout.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminComplaints from './pages/admin/AdminComplaints.jsx'
import AdminComplaintDetail from './pages/admin/AdminComplaintDetail.jsx'
import AdminAnalytics from './pages/admin/AdminAnalytics.jsx'
import AdminUsers from './pages/admin/AdminUsers.jsx'

// Technician pages
import TechLayout from './components/layout/TechLayout.jsx'
import TechDashboard from './pages/technician/TechDashboard.jsx'
import TechComplaints from './pages/technician/TechComplaints.jsx'
import TechComplaintDetail from './pages/technician/TechComplaintDetail.jsx'

// Customer pages
import CustomerLayout from './components/layout/CustomerLayout.jsx'
import CustomerDashboard from './pages/customer/CustomerDashboard.jsx'
import CustomerComplaints from './pages/customer/CustomerComplaints.jsx'
import CustomerNewComplaint from './pages/customer/CustomerNewComplaint.jsx'
import CustomerComplaintDetail from './pages/customer/CustomerComplaintDetail.jsx'

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="page-loading"><div className="spinner"></div></div>
  if (!user) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

function RoleRouter() {
  const { user, loading } = useAuth()
  if (loading) return <div className="page-loading"><div className="spinner"></div></div>
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />
  if (user.role === 'technician') return <Navigate to="/tech/dashboard" replace />
  return <Navigate to="/customer/dashboard" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<RoleRouter />} />

        {/* Admin */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="complaints" element={<AdminComplaints />} />
          <Route path="complaints/:id" element={<AdminComplaintDetail />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>

        {/* Technician */}
        <Route path="/tech" element={<ProtectedRoute allowedRoles={['technician']}><TechLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<TechDashboard />} />
          <Route path="complaints" element={<TechComplaints />} />
          <Route path="complaints/:id" element={<TechComplaintDetail />} />
        </Route>

        {/* Customer */}
        <Route path="/customer" element={<ProtectedRoute allowedRoles={['customer']}><CustomerLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<CustomerDashboard />} />
          <Route path="complaints" element={<CustomerComplaints />} />
          <Route path="complaints/new" element={<CustomerNewComplaint />} />
          <Route path="complaints/:id" element={<CustomerComplaintDetail />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
