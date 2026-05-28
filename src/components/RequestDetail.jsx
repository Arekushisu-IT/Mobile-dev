import { Icons } from './Icons'

export default function RequestDetail({ request, onBack }) {
  if (!request) return null

  const statusBadge = (status) => {
    const map = {
      pending: 'badge-pending', approved: 'badge-approved',
      rejected: 'badge-rejected', processing: 'badge-processing',
    }
    return <span className={`badge ${map[status] || 'badge-pending'}`}>{status}</span>
  }

  const timelineItems = [
    { label: 'Request Submitted', date: request.submittedAt, status: 'active' },
    { label: 'Under Review', date: request.status !== 'pending' ? request.updatedAt : null, status: request.status === 'pending' ? 'pending' : 'active' },
    { label: request.status === 'rejected' ? 'Rejected' : 'Approved', date: ['approved', 'rejected'].includes(request.status) ? request.updatedAt : null, status: ['approved', 'rejected'].includes(request.status) ? 'active' : 'inactive' },
    { label: 'Ready for Pickup', date: null, status: request.status === 'approved' ? 'pending' : 'inactive' },
  ]

  return (
    <div className="request-form-page">
      <div className="register-header">
        <button className="back-btn" onClick={onBack}>{Icons.arrowLeft}</button>
      </div>

      <div className="form-page-content">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>{request.id}</h2>
          {statusBadge(request.status)}
        </div>

        <div className="review-card">
          <div className="review-row">
            <div className="review-label">Document Type</div>
            <div className="review-value">{request.type}</div>
          </div>
          <div className="review-row">
            <div className="review-label">Purpose</div>
            <div className="review-value">{request.purpose}</div>
          </div>
          <div className="review-row">
            <div className="review-label">Submitted</div>
            <div className="review-value">{request.submittedAt}</div>
          </div>
          <div className="review-row">
            <div className="review-label">Last Updated</div>
            <div className="review-value">{request.updatedAt}</div>
          </div>
          <div className="review-row">
            <div className="review-label">Address</div>
            <div className="review-value">{request.address}</div>
          </div>
        </div>

        <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 20, marginBottom: 4 }}>Status Timeline</h3>

        <div className="timeline">
          {timelineItems.map((item, i) => (
            <div key={i} className="timeline-item">
              <div className={`timeline-dot ${item.status}`}>
                {item.status === 'active' ? Icons.check : item.status === 'pending' ? Icons.clock : ''}
              </div>
              <div className="timeline-content">
                <h4>{item.label}</h4>
                <p>{item.date || 'Waiting...'}</p>
              </div>
            </div>
          ))}
        </div>

        <button className="btn btn-outline" onClick={onBack} style={{ marginTop: 8 }}>
          {Icons.arrowLeft} Back to Dashboard
        </button>
      </div>
    </div>
  )
}
