import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { complaintService } from '../../services/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { getStatusBadgeClass, getPriorityDotClass, timeAgo } from '../../services/helpers.js'
import { ClipboardList, Clock, Wrench, CheckCircle, PlusCircle } from 'lucide-react'

export default function CustomerDashboard() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    complaintService.list({}).then(r => setComplaints(r.data)).finally(() => setLoading(false))
  }, [])

  const stats = [
    { label:'Total Submitted', value:complaints.length,                                            color:'blue',   icon:<ClipboardList size={22}/> },
    { label:'Pending',         value:complaints.filter(c=>c.status==='Submitted').length,           color:'orange', icon:<Clock size={22}/> },
    { label:'In Progress',     value:complaints.filter(c=>['Assigned','In Progress'].includes(c.status)).length, color:'yellow', icon:<Wrench size={22}/> },
    { label:'Resolved',        value:complaints.filter(c=>['Resolved','Closed'].includes(c.status)).length, color:'green', icon:<CheckCircle size={22}/> },
  ]

  const recent = [...complaints].slice(0,5)

  return (
    <>
      <div className="topbar">
        <div>
          <span className="topbar-title">My Dashboard</span>
          <span className="topbar-subtitle">— Welcome, {user?.full_name}</span>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/customer/complaints/new')}>
          <PlusCircle size={15}/> New Complaint
        </button>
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
            <span className="card-title">Recent Complaints</span>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/customer/complaints')}>View All</button>
          </div>
          <div className="table-wrap">
            {loading ? <div className="empty-state"><div className="spinner"></div></div> : recent.length===0 ? (
              <div className="empty-state">
                <ClipboardList size={48}/>
                <h3>No complaints yet</h3>
                <p>Submit your first maintenance request to get started.</p>
                <button className="btn btn-primary" style={{marginTop:12}} onClick={() => navigate('/customer/complaints/new')}>
                  <PlusCircle size={15}/> Submit Complaint
                </button>
              </div>
            ) : (
              <table>
                <thead>
                  <tr><th>ID</th><th>Title</th><th>Category</th><th>Priority</th><th>Status</th><th>Technician</th><th>Submitted</th></tr>
                </thead>
                <tbody>
                  {recent.map(c => (
                    <tr key={c.id} onClick={() => navigate(`/customer/complaints/${c.id}`)}>
                      <td><span className="complaint-id">{c.complaint_id}</span></td>
                      <td style={{fontWeight:500}}>{c.title}</td>
                      <td><span className="badge badge-submitted">{c.category}</span></td>
                      <td><span className={getPriorityDotClass(c.priority)}></span>{c.priority}</td>
                      <td><span className={getStatusBadgeClass(c.status)}>{c.status}</span></td>
                      <td style={{color:'#64748b'}}>{c.technician_name || <span style={{color:'#cbd5e1',fontStyle:'italic'}}>Not assigned</span>}</td>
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
