import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { complaintService } from '../../services/api.js'
import { getStatusBadgeClass, getPriorityDotClass, formatDate } from '../../services/helpers.js'
import { Search, PlusCircle } from 'lucide-react'

export default function CustomerComplaints() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const params = {}
    if (search) params.search = search
    if (statusFilter) params.status = statusFilter
    complaintService.list(params).then(r => setComplaints(r.data)).finally(() => setLoading(false))
  }, [search, statusFilter])

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">My Complaints</span>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/customer/complaints/new')}>
          <PlusCircle size={15}/> New Complaint
        </button>
      </div>
      <div className="page-body">
        <div className="card">
          <div className="filters-bar">
            <div className="search-input-wrap">
              <Search size={15}/>
              <input className="form-input search-input" placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)}/>
            </div>
            <select className="form-select filter-select" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              {['Submitted','Assigned','In Progress','Resolved','Closed'].map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="table-wrap">
            {loading ? <div className="empty-state"><div className="spinner"></div></div> : complaints.length===0 ? (
              <div className="empty-state">
                <h3>No complaints found</h3>
                <button className="btn btn-primary" style={{marginTop:12}} onClick={() => navigate('/customer/complaints/new')}>
                  <PlusCircle size={15}/> Submit a Complaint
                </button>
              </div>
            ) : (
              <table>
                <thead>
                  <tr><th>ID</th><th>Title</th><th>Category</th><th>Location</th><th>Priority</th><th>Status</th><th>Technician</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {complaints.map(c=>(
                    <tr key={c.id} onClick={()=>navigate(`/customer/complaints/${c.id}`)}>
                      <td><span className="complaint-id">{c.complaint_id}</span></td>
                      <td style={{fontWeight:500}}>{c.title}</td>
                      <td><span className="badge badge-submitted">{c.category}</span></td>
                      <td style={{color:'#64748b',fontSize:'.85rem'}}>{c.location}</td>
                      <td><span className={getPriorityDotClass(c.priority)}></span>{c.priority}</td>
                      <td><span className={getStatusBadgeClass(c.status)}>{c.status}</span></td>
                      <td style={{color:'#64748b'}}>{c.technician_name||<span style={{color:'#cbd5e1',fontStyle:'italic'}}>Unassigned</span>}</td>
                      <td style={{color:'#64748b',fontSize:'.8rem'}}>{formatDate(c.created_at)}</td>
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
