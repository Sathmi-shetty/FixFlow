import React from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { LayoutDashboard, ClipboardList, LogOut, Wrench } from 'lucide-react'
import { getInitials } from '../../services/helpers.js'

export default function TechLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon"><Wrench color="white" size={20} /></div>
          <div>
            <h1>FixFlow</h1>
            <span>Technician Portal</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-label">Main Menu</span>
          <NavLink to="/tech/dashboard" className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/tech/complaints" className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
            <ClipboardList size={18} /> My Work Orders
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{getInitials(user?.full_name)}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.full_name}</div>
              <div className="sidebar-user-role">{user?.department || 'Technician'}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={() => { logout(); navigate('/login') }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
