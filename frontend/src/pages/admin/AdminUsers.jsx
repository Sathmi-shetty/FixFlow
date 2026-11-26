import React, { useEffect, useState } from 'react'
import { userService } from '../../services/api.js'
import { formatDate, getInitials } from '../../services/helpers.js'
import { Users, Wrench, User } from 'lucide-react'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('all')

  useEffect(() => {
    userService.all().then(r => setUsers(r.data)).finally(() => setLoading(false))
  }, [])

  const filtered = tab === 'all' ? users : users.filter(u => u.role === tab)

  const roleColor = { admin: '#8b5cf6', technician: '#3b82f6', customer: '#10b981' }
  const roleBg    = { admin: '#faf5ff', technician: '#eff6ff', customer: '#f0fdf4' }

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Users</span>
        <span className="topbar-subtitle">— All system users</span>
      </div>

      <div className="page-body">
        {/* Tabs */}
        <div style={{display:'flex',gap:8,marginBottom:20}}>
          {['all','admin','technician','customer'].map(t => (
            <button key={t} className={`btn ${tab===t?'btn-primary':'btn-secondary'} btn-sm`}
              style={{textTransform:'capitalize'}} onClick={() => setTab(t)}>
              {t === 'all' ? 'All Users' : t + 's'}
            </button>
          ))}
        </div>

        <div className="card">
          <div className="table-wrap">
            {loading ? (
              <div className="empty-state"><div className="spinner"></div></div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <Users size={48} />
                <h3>No users found</h3>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Phone</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u.id} style={{cursor:'default'}}>
                      <td>
                        <div style={{display:'flex',alignItems:'center',gap:10}}>
                          <div style={{
                            width:34,height:34,borderRadius:'50%',
                            background:roleBg[u.role]||'#f1f5f9',
                            color:roleColor[u.role]||'#64748b',
                            display:'flex',alignItems:'center',justifyContent:'center',
                            fontWeight:700,fontSize:'.8rem',flexShrink:0
                          }}>
                            {getInitials(u.full_name)}
                          </div>
                          <span style={{fontWeight:500}}>{u.full_name}</span>
                        </div>
                      </td>
                      <td style={{color:'#64748b'}}>{u.email}</td>
                      <td>
                        <span className="badge" style={{
                          background:roleBg[u.role]||'#f1f5f9',
                          color:roleColor[u.role]||'#64748b',
                          textTransform:'capitalize'
                        }}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{color:'#64748b'}}>{u.department || '—'}</td>
                      <td style={{color:'#64748b'}}>{u.phone || '—'}</td>
                      <td style={{color:'#64748b',fontSize:'.8rem'}}>{formatDate(u.created_at)}</td>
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
