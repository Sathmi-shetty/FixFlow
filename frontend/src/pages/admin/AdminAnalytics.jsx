import React, { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area,
} from 'recharts'
import { analyticsService } from '../../services/api.js'

const COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#f97316','#ec4899']
const STATUS_COLORS = { Submitted:'#64748b', Assigned:'#3b82f6', 'In Progress':'#f97316', Resolved:'#10b981', Closed:'#6b7280' }
const PRIORITY_COLORS = { Low:'#22c55e', Medium:'#eab308', High:'#f97316', Critical:'#ef4444' }

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{background:'#1e293b',color:'#f1f5f9',padding:'10px 14px',borderRadius:8,fontSize:'.82rem',border:'1px solid #334155'}}>
      <div style={{fontWeight:600,marginBottom:4}}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{color: p.color || '#94a3b8'}}>{p.name}: <strong>{p.value}</strong></div>
      ))}
    </div>
  )
}

export default function AdminAnalytics() {
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      analyticsService.summary(),
      analyticsService.byCategory(),
      analyticsService.byPriority(),
      analyticsService.byStatus(),
      analyticsService.monthlyTrend(),
      analyticsService.technicianWorkload(),
    ]).then(([summary, cat, prio, status, trend, tech]) => {
      setData({ summary: summary.data, cat: cat.data, prio: prio.data, status: status.data, trend: trend.data, tech: tech.data })
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page-loading" style={{minHeight:'60vh'}}><div className="spinner"></div></div>

  const { summary, cat, prio, status, trend, tech } = data

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Analytics & Reports</span>
        <span className="topbar-subtitle">— Real-time insights from your database</span>
      </div>

      <div className="page-body">
        {/* Summary numbers */}
        <div className="stats-grid" style={{marginBottom:24}}>
          {[
            {label:'Total',value:summary?.total,color:'#3b82f6',bg:'#eff6ff'},
            {label:'Pending',value:summary?.pending,color:'#f97316',bg:'#fff7ed'},
            {label:'In Progress',value:summary?.in_progress,color:'#eab308',bg:'#fefce8'},
            {label:'Resolved',value:summary?.resolved,color:'#10b981',bg:'#f0fdf4'},
            {label:'Closed',value:summary?.closed,color:'#6b7280',bg:'#f4f4f5'},
          ].map(s => (
            <div className="stat-card" key={s.label}>
              <div style={{width:48,height:48,borderRadius:12,background:s.bg,display:'flex',alignItems:'center',justifyContent:'center'}}>
                <span style={{fontSize:'1.4rem',fontWeight:800,color:s.color}}>{s.value}</span>
              </div>
              <div>
                <div className="stat-value" style={{fontSize:'1.5rem'}}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="charts-grid">
          {/* Complaints by Category */}
          <div className="chart-card">
            <div className="chart-title">Complaints by Category</div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={cat} margin={{top:0,right:10,left:-10,bottom:40}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="category" tick={{fontSize:11}} angle={-30} textAnchor="end" />
                <YAxis tick={{fontSize:11}} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[6,6,0,0]}>
                  {cat?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Complaints by Priority (Pie) */}
          <div className="chart-card">
            <div className="chart-title">Complaints by Priority</div>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={prio} dataKey="count" nameKey="priority" cx="50%" cy="50%" outerRadius={90} label={({priority,percent}) => `${priority} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                  {prio?.map((entry, i) => <Cell key={i} fill={PRIORITY_COLORS[entry.priority] || COLORS[i]} />)}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Status distribution */}
          <div className="chart-card">
            <div className="chart-title">Status Distribution</div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={status} layout="vertical" margin={{top:0,right:20,left:40,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false}/>
                <XAxis type="number" tick={{fontSize:11}} allowDecimals={false}/>
                <YAxis type="category" dataKey="status" tick={{fontSize:11}} width={80}/>
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[0,6,6,0]}>
                  {status?.map((entry,i) => <Cell key={i} fill={STATUS_COLORS[entry.status] || COLORS[i]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Monthly Trend */}
          <div className="chart-card">
            <div className="chart-title">Monthly Complaint Trend</div>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={trend} margin={{top:5,right:10,left:-10,bottom:0}}>
                <defs>
                  <linearGradient id="blue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{fontSize:11}} />
                <YAxis tick={{fontSize:11}} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="count" stroke="#3b82f6" fill="url(#blue)" strokeWidth={2} name="Complaints" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Technician Workload */}
        <div className="chart-card chart-full" style={{marginTop:0}}>
          <div className="chart-title">Technician Workload</div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={tech} margin={{top:5,right:20,left:-10,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="technician" tick={{fontSize:11}} />
              <YAxis tick={{fontSize:11}} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="total" name="Total" fill="#3b82f6" radius={[4,4,0,0]} />
              <Bar dataKey="in_progress" name="In Progress" fill="#f59e0b" radius={[4,4,0,0]} />
              <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  )
}
