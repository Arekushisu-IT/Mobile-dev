import { useState } from 'react'
import { Icons } from './Icons'

export default function AdminDashboard({ user, requests, onLogout, onStatusUpdate }) {
  const [tab, setTab] = useState('overview')
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  const pending = requests.filter(r => r.status === 'pending').length
  const processing = requests.filter(r => r.status === 'processing').length
  const approved = requests.filter(r => r.status === 'approved').length
  const rejected = requests.filter(r => r.status === 'rejected').length

  const filtered = requests.filter(r => {
    const matchSearch = r.id.toLowerCase().includes(search.toLowerCase()) ||
      r.userName.toLowerCase().includes(search.toLowerCase()) ||
      r.type.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || r.status === filterStatus
    return matchSearch && matchStatus
  })

  const statusBadge = (status) => {
    const map = {
      pending: 'badge-pending', approved: 'badge-approved',
      rejected: 'badge-rejected', processing: 'badge-processing',
    }
    return <span className={`badge ${map[status] || 'badge-pending'}`}>{status}</span>
  }

  return (
    <>
      <div className="header">
        <div>
          <h1>Barangay Lagao</h1>
          <p>Admin Portal</p>
        </div>
        <button className="header-btn" onClick={onLogout}>
          {Icons.logout} Logout
        </button>
      </div>

      <div className="user-info">
        <div className="user-avatar">{Icons.user}</div>
        <div>
          <div className="user-name">{user.name}</div>
          <div className="user-email">Administrator</div>
        </div>
      </div>

      <div className="admin-tabs" style={{ margin: '16px 20px' }}>
        <button className={`admin-tab ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
          {Icons.grid} Overview
        </button>
        <button className={`admin-tab ${tab === 'analytics' ? 'active' : ''}`} onClick={() => setTab('analytics')}>
          {Icons.chart} Analytics
        </button>
      </div>

      <div className="content">
        {tab === 'overview' && (
          <>
            <div className="admin-stats">
              <div className="stat-card">
                <div className="stat-icon" style={{ color: '#f59e0b' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                </div>
                <div className="stat-number pending">{pending}</div>
                <div className="stat-label">Pending</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ color: '#2563eb' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <div className="stat-number processing">{processing}</div>
                <div className="stat-label">Processing</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ color: '#16a34a' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="8 12 11 15 16 9"/></svg>
                </div>
                <div className="stat-number approved">{approved}</div>
                <div className="stat-label">Approved</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ color: '#dc2626' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                </div>
                <div className="stat-number rejected">{rejected}</div>
                <div className="stat-label">Rejected</div>
              </div>
            </div>

            <div className="search-filter">
              <div className="search-wrapper">
                <span className="search-icon">{Icons.search}</span>
                <input className="search-input" placeholder="Search by ID, name, or document type..."
                  value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <select className="form-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="export-row">
              <button className="export-btn">{Icons.download} Export CSV</button>
              <button className="export-btn">{Icons.download} Export PDF</button>
              <button className="export-btn">{Icons.chart} Export Analytics</button>
            </div>

            <div className="section-header">
              <h2>All Requests ({filtered.length})</h2>
              <span>Showing {filtered.length} of {requests.length} requests</span>
            </div>

            {filtered.map(r => (
              <div key={r.id} className="admin-request-card">
                <div className="admin-card-top">
                  <span className="name">{r.userName}</span>
                  {statusBadge(r.status)}
                </div>
                <div className="admin-card-details">
                  <div><strong>{r.id}</strong> · {r.type}</div>
                  <div>Purpose: {r.purpose}</div>
                  <div>Submitted: {r.submittedAt}</div>
                </div>
                {r.status === 'pending' && (
                  <div className="admin-action-btns">
                    <button className="btn btn-success btn-sm" onClick={() => onStatusUpdate(r.id, 'approved')}>
                      {Icons.check} Approve
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => onStatusUpdate(r.id, 'rejected')}>
                      {Icons.x} Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </>
        )}

        {tab === 'analytics' && (
          <div style={{ padding: 20 }}>
            <div className="review-card">
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Request Summary</h3>
              {[
                { label: 'Total Requests', value: requests.length, color: 'var(--primary)' },
                { label: 'Approved', value: approved, color: 'var(--success)' },
                { label: 'Pending', value: pending, color: 'var(--warning)' },
                { label: 'Rejected', value: rejected, color: 'var(--danger)' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < 3 ? '1px solid var(--border)' : 'none' }}>
                  <span style={{ fontSize: 14 }}>{item.label}</span>
                  <span style={{ fontSize: 20, fontWeight: 800, color: item.color }}>{item.value}</span>
                </div>
              ))}
            </div>

            <div className="review-card" style={{ marginTop: 12 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Document Types</h3>
              {['Barangay Clearance', 'Certificate of Residency', 'Certificate of Indigency'].map((type, i) => {
                const count = requests.filter(r => r.type === type).length
                const pct = requests.length ? Math.round((count / requests.length) * 100) : 0
                return (
                  <div key={i} style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                      <span>{type}</span>
                      <span style={{ fontWeight: 600 }}>{count} ({pct}%)</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
