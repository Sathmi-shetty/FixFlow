import React, { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { complaintService } from '../../services/api.js'
import { getStatusBadgeClass, getPriorityDotClass, formatDate } from '../../services/helpers.js'
import { Search, Filter } from 'lucide-react'

const CATEGORIES = ['', 'Plumbing','Electrical','HVAC','Carpentry','Cleaning','IT Support','Security','Other']
const STATUSES   = ['', 'Submitted','Assigned','In Progress','Resolved','Closed']
const PRIORITIES = ['', 'Low','Medium','High','Critical']

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ search: '', status: '', category: '', priority: '' })
  const navigate = useNavigate()

  const load = useCallback(() => {
    setLoading(true)
    const params = {}
    if (filters.search)   params.search   = filters.search
    if (filters.status)   params.status   = filters.status
    if (filters.category) params.category = filters.category
    if (filters.priority) params.priority = filters.priority
    complaintService.list(params)
      .then(r => setComplaints(r.data))
      .finally(() => setLoading(false))
  }, [filters])

  useEffect(() => { load() }, [load])

  const set = (k) => (e) => setFilters(f => ({ ...f, [k]: e.target.value }))

  return (
    <>
      <div className="topbar">
        <div>
          <span className="topbar-title">All Complaints</span>
          <span className="topbar-subtitle">— Manage and assign service requests</span>
        </div>
        <span style={{background:'#eff6ff',color:'#2563eb',padding:'4px 12px',borderRadius:999,fontSize:'.8rem',fontWeight:600}}>
          {complaints.length} records
        </span>
      </div>

      <div className="page-body">
        <div className="card">
          {/* Filters */}
          <div className="filters-bar">
            <div className="search-input-wrap">
              <Search size={15} />
              <input className="form-input search-input" placeholder="Search ID, title, location…" value={filters.search} onChange={set('search')} />
            </div>
            <select className="form-select filter-select" value={filters.status} onChange={set('status')}>
              {STATUSES.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
            </select>
            <select className="form-select filter-select" value={filters.category} onChange={set('category')}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c || 'All Categories'}</option>)}
            </select>
            <select className="form-select filter-select" value={filters.priority} onChange={set('priority')}>
              {PRIORITIES.map(p => <option key={p} value={p}>{p || 'All Priorities'}</option>)}
            </select>
          </div>

          {/* Table */}
          <div className="table-wrap">
            {loading ? (
              <div className="empty-state"><div className="spinner"></div></div>
            ) : complaints.length === 0 ? (
              <div className="empty-state">
                <Filter size={48} />
                <h3>No complaints found</h3>
                <p>Try adjusting your filters.</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th><th>Title</th><th>Category</th><th>Customer</th>
                    <th>Priority</th><th>Status</th><th>Technician</th><th>Location</th><th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map(c => (
                    <tr key={c.id} onClick={() => navigate(`/admin/complaints/${c.id}`)}>
                      <td><span className="complaint-id">{c.complaint_id}</span></td>
                      <td style={{maxWidth:180,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',fontWeight:500}}>{c.title}</td>
                      <td><span className="badge badge-submitted" style={{fontSize:'.72rem'}}>{c.category}</span></td>
                      <td>{c.customer_name}</td>
                      <td>
                        <span className={getPriorityDotClass(c.priority)}></span>
                        {c.priority}
                      </td>
                      <td><span className={getStatusBadgeClass(c.status)}>{c.status}</span></td>
                      <td style={{color:'#64748b'}}>{c.technician_name || <span style={{color:'#cbd5e1',fontStyle:'italic'}}>Unassigned</span>}</td>
                      <td style={{color:'#64748b',fontSize:'.82rem'}}>{c.location}</td>
                      <td style={{color:'#64748b',fontSize:'.8rem',whiteSpace:'nowrap'}}>{formatDate(c.created_at)}</td>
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
