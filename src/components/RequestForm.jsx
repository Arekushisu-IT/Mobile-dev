import { useState } from 'react'
import { Icons } from './Icons'

const DOC_TYPES = [
  'Barangay Clearance',
  'Certificate of Residency',
  'Certificate of Indigency',
]

export default function RequestForm({ onBack, onSubmit }) {
  const [form, setForm] = useState({ type: '', purpose: '', notes: '' })

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <div className="request-form-page">
      <div className="register-header">
        <button className="back-btn" onClick={onBack}>{Icons.arrowLeft}</button>
      </div>

      <div className="form-page-content">
        <h2>New Document Request</h2>
        <p className="subtitle">Fill out the details below to submit your request</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">{Icons.document} Document Type <span className="required">*</span></label>
            <select className="form-select" value={form.type} onChange={(e) => update('type', e.target.value)} required>
              <option value="">Select document type</option>
              {DOC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Purpose <span className="required">*</span></label>
            <input className="form-input" placeholder="e.g. Employment requirement" value={form.purpose}
              onChange={(e) => update('purpose', e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Additional Notes</label>
            <textarea className="form-textarea" placeholder="Any additional information..." value={form.notes}
              onChange={(e) => update('notes', e.target.value)} />
          </div>

          <div className="btn-row" style={{ marginTop: 24 }}>
            <button className="btn btn-outline" type="button" onClick={onBack}>Cancel</button>
            <button className="btn btn-blue" type="submit">{Icons.check} Submit</button>
          </div>
        </form>
      </div>
    </div>
  )
}
