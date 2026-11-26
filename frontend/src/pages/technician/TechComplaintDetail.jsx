import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { complaintService } from '../../services/api.js'
import { getStatusBadgeClass, getPriorityBadgeClass, formatDateTime } from '../../services/helpers.js'
import toast from 'react-hot-toast'
import { ArrowLeft, User, MapPin, Tag, Calendar, Send } from 'lucide-react'

export default function TechComplaintDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [complaint, setComplaint] = useState(null)
  const [loading, setLoading] = useState(true)
  const [note, setNote] = useState('')
  const [newStatus, setNewStatus] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    complaintService.get(id).then(r => {
      setComplaint(r.data)
    }).finally(() => setLoading(false))
  }, [id])

  const availableTransitions = {
    'Assigned': [{ label: 'Start Work (In Progress)', value: 'In Progress' }],
    'In Progress': [{ label: 'Mark as Resolved', value: 'Resolved' }],
    'Resolved': [],
    'Closed': [],
    'Submitted': [],
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!note.trim()) return toast.error('Please add a note')
    setSubmitting(true)
    try {
      const payload = { note: note.trim() }
      if (newStatus) payload.status_changed_to = newStatus
      const { data } = await complaintService.addNote(id, payload)
      setComplaint(data)
      setNote('')
      setNewStatus('')
      toast.success(newStatus ? `Status updated to "${newStatus}"` : 'Note added')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="page-loading" style={{minHeight:'60vh'}}><div className="spinner"></div></div>
  if (!complaint) return <div className="page-body"><p>Not found.</p></div>

  const transitions = availableTransitions[complaint.status] || []

  return (
    <>
      <div className="topbar">
        <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}><ArrowLeft size={15}/> Back</button>
        <div style={{flex:1,marginLeft:12}}>
          <span className="topbar-title">{complaint.complaint_id}</span>
          <span className="topbar-subtitle">— {complaint.title}</span>
        </div>
        <span className={getStatusBadgeClass(complaint.status)}>{complaint.status}</span>
      </div>

      <div className="page-body">
        <div className="detail-grid">
          <div>
            <div className="card" style={{marginBottom:20}}>
              <div className="card-header"><span className="card-title">Work Order Details</span></div>
              <div className="card-body">
                <div className="detail-grid-fields" style={{marginBottom:20}}>
                  <div>
                    <div className="detail-label"><User size={12}/> Customer</div>
                    <div className="detail-value">{complaint.customer_name}</div>
                    <div style={{fontSize:'.8rem',color:'#64748b'}}>{complaint.customer_email}</div>
                  </div>
                  <div>
                    <div className="detail-label"><MapPin size={12}/> Location</div>
                    <div className="detail-value">{complaint.location}</div>
                  </div>
                  <div>
                    <div className="detail-label"><Tag size={12}/> Category</div>
                    <div className="detail-value">{complaint.category}</div>
                  </div>
                  <div>
                    <div className="detail-label"><Calendar size={12}/> Submitted</div>
                    <div className="detail-value" style={{fontSize:'.85rem'}}>{formatDateTime(complaint.created_at)}</div>
                  </div>
                </div>
                <div className="detail-label">Issue Description</div>
                <div style={{background:'#f8fafc',borderRadius:8,padding:'12px 16px',fontSize:'.88rem',lineHeight:1.7,color:'#334155',marginTop:4}}>
                  {complaint.description}
                </div>
              </div>
            </div>

            {/* Add note / update status */}
            {!['Resolved','Closed'].includes(complaint.status) && (
              <div className="card" style={{marginBottom:20}}>
                <div className="card-header"><span className="card-title">Add Progress Update</span></div>
                <div className="card-body">
                  <form onSubmit={handleSubmit}>
                    <div className="form-group">
                      <label className="form-label">Progress Note <span className="required">*</span></label>
                      <textarea className="form-textarea" rows={3} placeholder="Describe what you did or found…"
                        value={note} onChange={e => setNote(e.target.value)} />
                    </div>
                    {transitions.length > 0 && (
                      <div className="form-group">
                        <label className="form-label">Update Status</label>
                        <select className="form-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                          <option value="">— Keep current status —</option>
                          {transitions.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                      </div>
                    )}
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      <Send size={15}/> {submitting ? 'Submitting…' : 'Submit Update'}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Activity Log */}
            <div className="card">
              <div className="card-header"><span className="card-title">Activity History</span></div>
              <div className="card-body">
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
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div>
            <div className="card">
              <div className="card-body">
                <div style={{display:'flex',flexDirection:'column',gap:14}}>
                  <div>
                    <div className="detail-label">Status</div>
                    <span className={getStatusBadgeClass(complaint.status)} style={{marginTop:4,display:'inline-flex'}}>{complaint.status}</span>
                  </div>
                  <div>
                    <div className="detail-label">Priority</div>
                    <span className={getPriorityBadgeClass(complaint.priority)} style={{marginTop:4,display:'inline-flex'}}>{complaint.priority}</span>
                  </div>
                  <div>
                    <div className="detail-label">Customer Phone</div>
                    <div className="detail-value" style={{fontSize:'.85rem'}}>{complaint.customer_email}</div>
                  </div>
                  <div>
                    <div className="detail-label">Last Updated</div>
                    <div style={{fontSize:'.82rem',color:'#64748b'}}>{formatDateTime(complaint.updated_at)}</div>
                  </div>
                  {complaint.resolution_notes && (
                    <div>
                      <div className="detail-label">Resolution Notes</div>
                      <div style={{background:'#f0fdf4',borderRadius:8,padding:'10px 12px',fontSize:'.85rem',color:'#166534',marginTop:4}}>
                        {complaint.resolution_notes}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
