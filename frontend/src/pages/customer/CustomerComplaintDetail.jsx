import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { complaintService } from '../../services/api.js'
import { getStatusBadgeClass, getPriorityBadgeClass, formatDateTime } from '../../services/helpers.js'
import { ArrowLeft, User, MapPin, Tag, Calendar, Wrench } from 'lucide-react'

export default function CustomerComplaintDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [complaint, setComplaint] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    complaintService.get(id).then(r => setComplaint(r.data)).finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="page-loading" style={{minHeight:'60vh'}}><div className="spinner"></div></div>
  if (!complaint) return <div className="page-body"><p>Complaint not found.</p></div>

  const statusSteps = ['Submitted','Assigned','In Progress','Resolved','Closed']
  const currentIdx = statusSteps.indexOf(complaint.status)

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
        {/* Status Progress Bar */}
        <div className="card" style={{marginBottom:20}}>
          <div className="card-body" style={{paddingBottom:20}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:4}}>
              {statusSteps.map((step, i) => (
                <React.Fragment key={step}>
                  <div style={{textAlign:'center',flex:1}}>
                    <div style={{
                      width:32,height:32,borderRadius:'50%',
                      background:i<=currentIdx?'#3b82f6':'#e2e8f0',
                      color:i<=currentIdx?'white':'#94a3b8',
                      display:'flex',alignItems:'center',justifyContent:'center',
                      margin:'0 auto 6px',fontSize:'.8rem',fontWeight:700,
                      boxShadow:i===currentIdx?'0 0 0 4px rgba(59,130,246,.2)':'none',
                      transition:'all .3s',
                    }}>
                      {i<currentIdx ? '✓' : i+1}
                    </div>
                    <div style={{fontSize:'.72rem',fontWeight:i===currentIdx?700:400,color:i<=currentIdx?'#0f172a':'#94a3b8'}}>
                      {step}
                    </div>
                  </div>
                  {i < statusSteps.length-1 && (
                    <div style={{flex:2,height:2,background:i<currentIdx?'#3b82f6':'#e2e8f0',borderRadius:2,marginBottom:22,transition:'all .3s'}}></div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        <div className="detail-grid">
          <div>
            <div className="card" style={{marginBottom:20}}>
              <div className="card-header"><span className="card-title">Complaint Details</span></div>
              <div className="card-body">
                <div className="detail-grid-fields" style={{marginBottom:20}}>
                  <div>
                    <div className="detail-label"><Tag size={12}/> Category</div>
                    <div className="detail-value">{complaint.category}</div>
                  </div>
                  <div>
                    <div className="detail-label"><MapPin size={12}/> Location</div>
                    <div className="detail-value">{complaint.location}</div>
                  </div>
                  <div>
                    <div className="detail-label"><Calendar size={12}/> Submitted</div>
                    <div className="detail-value" style={{fontSize:'.85rem'}}>{formatDateTime(complaint.created_at)}</div>
                  </div>
                  <div>
                    <div className="detail-label">Last Updated</div>
                    <div style={{fontSize:'.85rem',color:'#64748b'}}>{formatDateTime(complaint.updated_at)}</div>
                  </div>
                </div>
                <div className="detail-label">Description</div>
                <div style={{background:'#f8fafc',borderRadius:8,padding:'12px 16px',fontSize:'.88rem',lineHeight:1.7,marginTop:4}}>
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

            <div className="card">
              <div className="card-header"><span className="card-title">Activity Timeline</span></div>
              <div className="card-body">
                {complaint.updates.length === 0 ? (
                  <div className="empty-state" style={{padding:'20px 0'}}><p>No activity yet.</p></div>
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

          <div>
            <div className="card">
              <div className="card-header"><span className="card-title">Assigned Technician</span></div>
              <div className="card-body">
                {complaint.technician_name ? (
                  <div style={{display:'flex',flexDirection:'column',gap:12}}>
                    <div style={{display:'flex',alignItems:'center',gap:12}}>
                      <div style={{width:48,height:48,background:'#eff6ff',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'#3b82f6',fontWeight:700,fontSize:'1rem'}}>
                        {complaint.technician_name.split(' ').map(n=>n[0]).join('').toUpperCase()}
                      </div>
                      <div>
                        <div style={{fontWeight:600,color:'#0f172a'}}>{complaint.technician_name}</div>
                        {complaint.technician_phone && <div style={{fontSize:'.82rem',color:'#64748b'}}>{complaint.technician_phone}</div>}
                      </div>
                    </div>
                    <div>
                      <div className="detail-label">Status</div>
                      <span className={getStatusBadgeClass(complaint.status)} style={{marginTop:4,display:'inline-flex'}}>{complaint.status}</span>
                    </div>
                    <div>
                      <div className="detail-label">Priority</div>
                      <span className={getPriorityBadgeClass(complaint.priority)} style={{marginTop:4,display:'inline-flex'}}>{complaint.priority}</span>
                    </div>
                  </div>
                ) : (
                  <div className="empty-state" style={{padding:'20px 0'}}>
                    <Wrench size={36} style={{color:'#cbd5e1'}}/>
                    <h3 style={{fontSize:'.9rem'}}>Not yet assigned</h3>
                    <p>An admin will assign a technician soon.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
