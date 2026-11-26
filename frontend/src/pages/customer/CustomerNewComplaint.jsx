import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { complaintService } from '../../services/api.js'
import toast from 'react-hot-toast'
import { ArrowLeft, Send } from 'lucide-react'

const CATEGORIES = ['Plumbing','Electrical','HVAC','Carpentry','Cleaning','IT Support','Security','Other']
const PRIORITIES  = ['Low','Medium','High','Critical']
const LOCATIONS   = [
  'Floor 1 - Room 101','Floor 2 - Conference Room A','Floor 2 - Conference Room B',
  'Floor 3 - Lab','Floor 4 - Server Room','Basement - Parking',
  'Rooftop','Main Lobby','Cafeteria','Floor 2 - Restroom','Other',
]

export default function CustomerNewComplaint() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '', description: '', category: '', location: '', priority: 'Medium',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.title.trim())       e.title       = 'Title is required'
    if (!form.description.trim()) e.description = 'Description is required'
    if (!form.category)           e.category    = 'Category is required'
    if (!form.location)           e.location    = 'Location is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const { data } = await complaintService.create(form)
      toast.success(`Complaint ${data.complaint_id} submitted successfully!`)
      navigate(`/customer/complaints/${data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit complaint')
    } finally {
      setLoading(false)
    }
  }

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value })
    setErrors({ ...errors, [k]: undefined })
  }

  return (
    <>
      <div className="topbar">
        <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={15}/> Back
        </button>
        <div style={{flex:1,marginLeft:12}}>
          <span className="topbar-title">Submit Complaint</span>
          <span className="topbar-subtitle">— Report a maintenance issue</span>
        </div>
      </div>

      <div className="page-body">
        <div style={{maxWidth:720,margin:'0 auto'}}>
          <div className="card">
            <div className="card-header">
              <span className="card-title">New Maintenance Request</span>
              <span style={{fontSize:'.8rem',color:'#64748b'}}>All fields marked * are required</span>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Complaint Title <span className="required">*</span></label>
                  <input className="form-input" placeholder="e.g. Leaking pipe in restroom" value={form.title} onChange={set('title')} />
                  {errors.title && <div className="form-error">{errors.title}</div>}
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Category <span className="required">*</span></label>
                    <select className="form-select" value={form.category} onChange={set('category')}>
                      <option value="">— Select Category —</option>
                      {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                    {errors.category && <div className="form-error">{errors.category}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location <span className="required">*</span></label>
                    <select className="form-select" value={form.location} onChange={set('location')}>
                      <option value="">— Select Location —</option>
                      {LOCATIONS.map(l => <option key={l}>{l}</option>)}
                    </select>
                    {errors.location && <div className="form-error">{errors.location}</div>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <div style={{display:'flex',gap:10}}>
                    {PRIORITIES.map(p => (
                      <label key={p} style={{display:'flex',alignItems:'center',gap:6,cursor:'pointer',padding:'8px 16px',
                        border:`2px solid ${form.priority===p?'#3b82f6':'#e2e8f0'}`,
                        background:form.priority===p?'#eff6ff':'white',
                        borderRadius:8,fontSize:'.85rem',fontWeight:600,
                        color:form.priority===p?'#1d4ed8':'#374151',transition:'all .15s'}}>
                        <input type="radio" name="priority" value={p} checked={form.priority===p}
                          onChange={set('priority')} style={{display:'none'}}/>
                        {p}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Detailed Description <span className="required">*</span></label>
                  <textarea className="form-textarea" rows={5}
                    placeholder="Please describe the issue in detail. Include what happened, when it started, and any relevant details…"
                    value={form.description} onChange={set('description')} />
                  {errors.description && <div className="form-error">{errors.description}</div>}
                  <div style={{fontSize:'.75rem',color:'#94a3b8',marginTop:4}}>
                    {form.description.length} characters — be as descriptive as possible
                  </div>
                </div>

                <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
                  <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    <Send size={15}/> {loading ? 'Submitting…' : 'Submit Complaint'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
