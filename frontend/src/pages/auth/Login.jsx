import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { authService } from '../../services/api.js'
import toast from 'react-hot-toast'
import { Wrench, Eye, EyeOff } from 'lucide-react'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return toast.error('Please fill in all fields')
    setLoading(true)
    try {
      const { data } = await authService.login(form)
      login(data.access_token, data.user)
      toast.success(`Welcome back, ${data.user.full_name}!`)
      if (data.user.role === 'admin') navigate('/admin/dashboard')
      else if (data.user.role === 'technician') navigate('/tech/dashboard')
      else navigate('/customer/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (role) => {
    const creds = {
      admin:      { email: 'admin@fixflow.com',      password: 'Demo@1234' },
      technician: { email: 'technician@fixflow.com', password: 'Demo@1234' },
      customer:   { email: 'customer@fixflow.com',   password: 'Demo@1234' },
    }
    setForm(creds[role])
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon"><Wrench color="white" size={28} /></div>
          <h2>FixFlow</h2>
          <p>Smart Service & Maintenance Management</p>
        </div>

        <div className="demo-hint">
          <strong>🚀 Quick Demo Login</strong>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
            <button className="btn btn-sm btn-secondary" style={{fontSize:'.75rem'}} onClick={() => fillDemo('admin')}>Admin</button>
            <button className="btn btn-sm btn-secondary" style={{fontSize:'.75rem'}} onClick={() => fillDemo('technician')}>Technician</button>
            <button className="btn btn-sm btn-secondary" style={{fontSize:'.75rem'}} onClick={() => fillDemo('customer')}>Customer</button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input" type="email" placeholder="you@example.com"
              value={form.email} onChange={e => setForm({...form, email: e.target.value})}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                className="form-input" type={showPw ? 'text' : 'password'} placeholder="••••••••"
                value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                style={{ paddingRight: 40 }}
              />
              <button type="button" onClick={() => setShowPw(!showPw)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="auth-link">
          Don't have an account? <Link to="/register">Create one</Link>
        </div>
      </div>
    </div>
  )
}
