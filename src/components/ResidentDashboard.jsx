import { useState } from 'react'
import { Icons } from './Icons'

export default function ResidentDashboard({ user, requests, onLogout, onNewRequest, onViewRequest }) {
  const [tab, setTab] = useState('requests')

  const pending = requests.filter(r => r.status === 'pending').length
  const completed = requests.filter(r => ['approved', 'completed'].includes(r.status)).length

  const notifications = [
    { id: 1, type: 'success', title: 'Request Approved', msg: 'Your Barangay Clearance (REQ-001) has been approved and is ready for pickup.', time: '2 hours ago', unread: true },
    { id: 2, type: 'info', title: 'System Update', msg: 'The Barangay Lagao system has been updated with new features.', time: '1 day ago', unread: false },
    { id: 3, type: 'warning', title: 'Reminder', msg: 'Please update your profile information to ensure accurate records.', time: '3 days ago', unread: false },
  ]

  const statusBadge = (status) => {
    const map = {
      pending: 'badge-pending', approved: 'badge-approved',
      rejected: 'badge-rejected', processing: 'badge-processing',
      ready: 'badge-ready', completed: 'badge-approved',
    }
    return <span className={`badge ${map[status] || 'badge-pending'}`}>{status}</span>
  }

  return (
    <>
      <div className="header">
        <div>
          <h1>Barangay Lagao</h1>
          <p>Resident Portal</p>
        </div>
        <button className="header-btn" onClick={onLogout}>
          {Icons.logout} Logout
        </button>
      </div>

      <div className="user-info">
        <div className="user-avatar">{Icons.user}</div>
        <div>
          <div className="user-name">{user.name}</div>
          <div className="user-email">{user.email}</div>
        </div>
      </div>

      <div className="submit-btn-area">
        <button id="new-request-btn" className="btn btn-blue" onClick={onNewRequest}>
          {Icons.plus} Submit New Request
        </button>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-number pending">{pending}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card">
          <div className="stat-number completed">{completed}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'requests' ? 'active' : ''}`} onClick={() => setTab('requests')}>
          {Icons.document} My Requests
        </button>
        <button className={`tab ${tab === 'notifications' ? 'active' : ''}`} onClick={() => setTab('notifications')}>
          {Icons.bell} Notifications
        </button>
      </div>

      <div className="content">
        {tab === 'requests' && (
          <div className="requests-list">
            {requests.length === 0 ? (
              <div className="empty-state">
                {Icons.document}
                <h3>No Requests Yet</h3>
                <p>Submit your first document request to get started.</p>
              </div>
            ) : (
              requests.map(r => (
                <div key={r.id} className="request-card" onClick={() => onViewRequest(r)}>
                  <div className="request-card-header">
                    <span className="request-id">{Icons.document} {r.id}</span>
                    {statusBadge(r.status)}
                  </div>
                  <div className="request-title">{r.type}</div>
                  <div className="request-purpose">{r.purpose}</div>
                  <div className="request-meta">
                    <span className="request-meta-item">{Icons.calendar} Submitted: {r.submittedAt}</span>
                    <span className="request-meta-item">{Icons.clock} Updated: {r.updatedAt}</span>
                    <span className="request-meta-item">{Icons.pin} {r.address}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'notifications' && (
          <div className="notif-list">
            {notifications.map(n => (
              <div key={n.id} className={`notif-item ${n.unread ? 'unread' : ''}`}>
                <div className={`notif-icon ${n.type}`}>
                  {n.type === 'success' ? Icons.check : n.type === 'warning' ? Icons.bell : Icons.document}
                </div>
                <div>
                  <div className="notif-title">{n.title}</div>
                  <div className="notif-msg">{n.msg}</div>
                  <div className="notif-time">{n.time}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
