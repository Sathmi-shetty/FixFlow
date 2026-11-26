import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { complaintService, userService } from '../../services/api.js'
import { getStatusBadgeClass, getPriorityBadgeClass, formatDateTime } from '../../services/helpers.js'
import toast from 'react-hot-toast'
import { ArrowLeft, User, MapPin, Tag, Calendar, Wrench, AlertTriangle } from 'lucide-react'

const STATUSES   = ['Submitted','Assigned','In Progress','Resolved','Closed']
const PRIORITIES = ['Low','Medium','High','Critical']

export default function AdminComplaintDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [complaint, setComplaint] = useState(null)
  const [technicians, setTechnicians] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ technician_id: '', priority: '', status: '', resolution_notes: '' })

  useEffect(() => {
    Promise.all([complaintService.get(id), userService.technicians()])
      .then(([c, t]) => {
        setComplaint(c.data)
        setTechnicians(t.data)
        setForm({
          technician_id: c.data.technician_id || '',
          priority: c.data.priority,
          status: c.data.status,
          resolution_notes: c.data.resolution_notes || '',
        })
      })
      .finally(() => setLoading(false))
  }, [id])

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = {}
      if (form.technician_id) payload.technician_id = Number(form.technician_id)
      if (form.priority !== complaint.priority) payload.priority = form.priority
      if (form.status !== complaint.status) payload.status = form.status
      if (form.resolution_notes !== complaint.resolution_notes) payload.resolution_notes = form.resolution_notes
      const { data } = await complaintService.update(id, payload)
      setComplaint(data)
      toast.success('Complaint updated successfully')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="page-loading" style={{minHeight:'60vh'}}><div className="spinner"></div></div>
  if (!complaint) return <div className="page-body"><p>Complaint not found.</p></div>

  return (
    <>
      <div className="topbar">
        <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={15} /> Back
        </button>
        <div style={{flex:1,marginLeft:12}}>
          <span className="topbar-title">{complaint.complaint_id}</span>
          <span className="topbar-subtitle">— {complaint.title}</span>
        </div>
        <span className={getStatusBadgeClass(complaint.status)}>{complaint.status}</span>
      </div>

      <div className="page-body">
        <div className="detail-grid">
          {/* Left: Complaint info */}
          <div>
            <div className="card" style={{marginBottom:20}}>
              <div className="card-header"><span className="card-title">Complaint Details</span></div>
              <div className="card-body">
                <div className="detail-grid-fields" style={{marginBottom:20}}>
                  <div>
                    <div className="detail-label"><User size={12} style={{marginRight:4}}/>Customer</div>
                    <div className="detail-value">{complaint.customer_name}</div>
                    <div style={{fontSize:'.8rem',color:'#64748b'}}>{complaint.customer_email}</div>
                  </div>
                  <div>
                    <div className="detail-label"><MapPin size={12} style={{marginRight:4}}/>Location</div>
                    <div className="detail-value">{complaint.location}</div>
                  </div>
                  <div>
                    <div className="detail-label"><Tag size={12} style={{marginRight:4}}/>Category</div>
                    <div className="detail-value">{complaint.category}</div>
                  </div>
                  <div>
                    <div className="detail-label"><Calendar size={12} style={{marginRight:4}}/>Submitted</div>
                    <div className="detail-value" style={{fontSize:'.85rem'}}>{formatDateTime(complaint.created_at)}</div>
                  </div>
                </div>

                <div className="detail-label" style={{marginBottom:6}}>Description</div>
                <div style={{background:'#f8fafc',borderRadius:8,padding:'12px 16px',fontSize:'.88rem',lineHeight:1.7,color:'#334155'}}>
                  {complaint.description}
                </div>

                {complaint.resolution_notes && (
                  <div style={{marginTop:16}}>
                    <div className="detail-label">Resolution Notes</div>
                    <div style={{background:'#f0fdf4',borderRadius:8,padding:'12px 16px',fontSize:'.88rem',color:'#166534',marginTop:4}}>
                      {complaint.resolution_notes}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Activity Log */}
            <div className="card">
              <div className="card-header"><span className="card-title">Activity History</span></div>
              <div className="card-body">
                {complaint.updates.length === 0 ? (
                  <div className="empty-state" style={{padding:'24px 0'}}>
                    <p>No activity yet.</p>
                  </div>
                ) : (
                  <div className="activity-log">
                    {[...complaint.updates].reverse().map(u => (
                      <div className="activity-item" key={u.id}>
                        <div className="activity-dot"></div>
                        <div>
                          <div className="activity-note">{u.note}</div>
                          <div className="activity-meta">
                            {u.author_name} · {formatDateTime(u.created_at)}
                            {u.status_changed_to && <span style={{marginLeft:8}} className={getStatusBadgeClass(u.status_changed_to)}>{u.status_changed_to}</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Admin controls */}
          <div>
            <div className="card">
              <div className="card-header"><span className="card-title"><Wrench size={15} style={{marginRight:6}}/>Admin Controls</span></div>
              <div className="card-body">
                <div className="form-group">
                  <label className="form-label">Assign Technician</label>
                  <select className="form-select" value={form.technician_id} onChange={e => setForm({...form, technician_id: e.target.value})}>
                    <option value="">— Unassigned —</option>
                    {technicians.map(t => (
                      <option key={t.id} value={t.id}>{t.full_name} ({t.department})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-select" value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
                    {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Resolution Notes</label>
                  <textarea className="form-textarea" rows={3} placeholder="Describe the resolution…"
                    value={form.resolution_notes} onChange={e => setForm({...form, resolution_notes: e.target.value})} />
                </div>
                <button className="btn btn-primary" style={{width:'100%'}} onClick={handleSave} disabled={saving}>
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </div>

            <div className="card" style={{marginTop:16}}>
              <div className="card-body">
                <div style={{display:'flex',flexDirection:'column',gap:10}}>
                  <div>
                    <div className="detail-label">Current Status</div>
                    <span className={getStatusBadgeClass(complaint.status)} style={{marginTop:4,display:'inline-flex'}}>{complaint.status}</span>
                  </div>
                  <div>
                    <div className="detail-label">Priority</div>
                    <span className={getPriorityBadgeClass(complaint.priority)} style={{marginTop:4,display:'inline-flex'}}><AlertTriangle size={11}/>{complaint.priority}</span>
                  </div>
                  <div>
                    <div className="detail-label">Assigned To</div>
                    <div className="detail-value">{complaint.technician_name || <span style={{color:'#94a3b8'}}>Not assigned</span>}</div>
                    {complaint.technician_phone && <div style={{fontSize:'.8rem',color:'#64748b'}}>{complaint.technician_phone}</div>}
                  </div>
                  <div>
                    <div className="detail-label">Last Updated</div>
                    <div style={{fontSize:'.82rem',color:'#64748b'}}>{formatDateTime(complaint.updated_at)}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
