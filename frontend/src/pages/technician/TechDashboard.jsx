import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { complaintService } from '../../services/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { getStatusBadgeClass, getPriorityDotClass, timeAgo } from '../../services/helpers.js'
import { ClipboardList, Clock, Wrench, CheckCircle } from 'lucide-react'

export default function TechDashboard() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    complaintService.list({}).then(r => setComplaints(r.data)).finally(() => setLoading(false))
  }, [])

  const stats = [
    { label: 'Total Assigned',   value: complaints.length, color: 'blue', icon: <ClipboardList size={22}/> },
    { label: 'Assigned',         value: complaints.filter(c=>c.status==='Assigned').length, color: 'orange', icon: <Clock size={22}/> },
    { label: 'In Progress',      value: complaints.filter(c=>c.status==='In Progress').length, color: 'yellow', icon: <Wrench size={22}/> },
    { label: 'Resolved',         value: complaints.filter(c=>c.status==='Resolved').length, color: 'green', icon: <CheckCircle size={22}/> },
  ]

  const active = complaints.filter(c => ['Assigned','In Progress'].includes(c.status))

  return (
    <>
      <div className="topbar">
        <div>
          <span className="topbar-title">My Dashboard</span>
          <span className="topbar-subtitle">— Welcome back, {user?.full_name}</span>
        </div>
      </div>
      <div className="page-body">
        <div className="stats-grid">
          {stats.map(s => (
            <div className="stat-card" key={s.label}>
              <div className={`stat-icon ${s.color}`}>{s.icon}</div>
              <div>
                <div className="stat-value">{loading ? '—' : s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Active Work Orders</span>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/tech/complaints')}>View All</button>
          </div>
          <div className="table-wrap">
            {loading ? <div className="empty-state"><div className="spinner"></div></div> :
             active.length === 0 ? (
              <div className="empty-state">
                <CheckCircle size={48} />
                <h3>All caught up!</h3>
                <p>No active work orders right now.</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr><th>ID</th><th>Title</th><th>Category</th><th>Location</th><th>Priority</th><th>Status</th><th>Updated</th></tr>
                </thead>
                <tbody>
                  {active.map(c => (
                    <tr key={c.id} onClick={() => navigate(`/tech/complaints/${c.id}`)}>
                      <td><span className="complaint-id">{c.complaint_id}</span></td>
                      <td style={{fontWeight:500}}>{c.title}</td>
                      <td><span className="badge badge-submitted">{c.category}</span></td>
                      <td style={{color:'#64748b',fontSize:'.85rem'}}>{c.location}</td>
                      <td><span className={getPriorityDotClass(c.priority)}></span>{c.priority}</td>
                      <td><span className={getStatusBadgeClass(c.status)}>{c.status}</span></td>
                      <td style={{color:'#64748b',fontSize:'.8rem'}}>{timeAgo(c.updated_at)}</td>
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
