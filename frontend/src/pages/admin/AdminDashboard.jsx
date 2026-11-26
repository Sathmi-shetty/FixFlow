import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyticsService, complaintService } from '../../services/api.js'
import { getStatusBadgeClass, getPriorityDotClass, formatDate, timeAgo } from '../../services/helpers.js'
import { ClipboardList, Clock, Wrench, CheckCircle, AlertTriangle, TrendingUp } from 'lucide-react'

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      analyticsService.summary(),
      complaintService.list({ limit: 10 }),
    ]).then(([s, r]) => {
      setSummary(s.data)
      setRecent(r.data.slice(0, 8))
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="page-loading" style={{minHeight: '60vh'}}>
      <div className="spinner"></div>
    </div>
  )

  const stats = [
    { label: 'Total Complaints',  value: summary?.total || 0,       icon: <ClipboardList size={22}/>, color: 'blue' },
    { label: 'Pending Review',    value: summary?.pending || 0,      icon: <Clock size={22}/>,         color: 'orange' },
    { label: 'In Progress',       value: summary?.in_progress || 0,  icon: <Wrench size={22}/>,        color: 'yellow' },
    { label: 'Assigned',          value: summary?.assigned || 0,     icon: <TrendingUp size={22}/>,    color: 'purple' },
    { label: 'Resolved',          value: summary?.resolved || 0,     icon: <CheckCircle size={22}/>,   color: 'green' },
    { label: 'Closed',            value: summary?.closed || 0,       icon: <AlertTriangle size={22}/>, color: 'red' },
  ]

  return (
    <>
      <div className="topbar">
        <div>
          <span className="topbar-title">Dashboard</span>
          <span className="topbar-subtitle">— Overview of all maintenance activities</span>
        </div>
        <span style={{fontSize:'.8rem',color:'#64748b'}}>{new Date().toLocaleDateString('en-US', {weekday:'long', year:'numeric', month:'long', day:'numeric'})}</span>
      </div>

      <div className="page-body">
        {/* Stats */}
        <div className="stats-grid">
          {stats.map(s => (
            <div className="stat-card" key={s.label}>
              <div className={`stat-icon ${s.color}`}>{s.icon}</div>
              <div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Complaints */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent Complaints</span>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/admin/complaints')}>
              View All
            </button>
          </div>
          <div className="table-wrap">
            {recent.length === 0 ? (
              <div className="empty-state">
                <ClipboardList size={48} />
                <h3>No complaints yet</h3>
                <p>Complaints submitted by customers will appear here.</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Customer</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Technician</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map(c => (
                    <tr key={c.id} onClick={() => navigate(`/admin/complaints/${c.id}`)}>
                      <td><span className="complaint-id">{c.complaint_id}</span></td>
                      <td style={{maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{c.title}</td>
                      <td><span className="badge badge-submitted">{c.category}</span></td>
                      <td>{c.customer_name}</td>
                      <td>
                        <span className={getPriorityDotClass(c.priority)}></span>
                        {c.priority}
                      </td>
                      <td><span className={getStatusBadgeClass(c.status)}>{c.status}</span></td>
                      <td style={{color:'#64748b'}}>{c.technician_name || <span style={{color:'#cbd5e1'}}>Unassigned</span>}</td>
                      <td style={{color:'#64748b',fontSize:'.8rem'}}>{timeAgo(c.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
