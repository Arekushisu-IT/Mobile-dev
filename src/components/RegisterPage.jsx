import { useState } from 'react'
import { Icons } from './Icons'

export default function RegisterPage({ onBack, onRegister }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    dob: '', contact: '', address: '',
  })

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const handleNext = (e) => {
    e.preventDefault()
    if (step < 3) setStep(step + 1)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onRegister(form)
  }

  const pct = Math.round((step / 3) * 100)

  return (
    <div className="register-page">
      <div className="register-header">
        <button className="back-btn" onClick={step > 1 ? () => setStep(step - 1) : onBack}>
          {Icons.arrowLeft}
        </button>
      </div>

      <div className="register-content">
        <div className="login-icon" style={{ margin: '0 auto 12px' }}>
          {Icons.docIcon}
        </div>
        <h1>Create Account</h1>
        <p className="subtitle">Register for Barangay Lagao services</p>

        <div className="progress-bar-area">
          <span className="progress-label">Step {step} of 3</span>
          <span className="progress-pct">{pct}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>

        {step === 1 && (
          <form onSubmit={handleNext} style={{ marginTop: 24 }}>
            <div className="form-group">
              <label className="form-label">{Icons.user} Full Name <span className="required">*</span></label>
              <input className="form-input" placeholder="Juan Dela Cruz" value={form.fullName}
                onChange={(e) => update('fullName', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">{Icons.mail} Email Address <span className="required">*</span></label>
              <input className="form-input" type="email" placeholder="your.email@example.com" value={form.email}
                onChange={(e) => update('email', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">{Icons.shield} Password <span className="required">*</span></label>
              <input className="form-input" type="password" placeholder="Minimum 8 characters" value={form.password}
                onChange={(e) => update('password', e.target.value)} required minLength={8} />
            </div>
            <div className="form-group">
              <label className="form-label">{Icons.shield} Confirm Password <span className="required">*</span></label>
              <input className="form-input" type="password" placeholder="Re-enter your password" value={form.confirmPassword}
                onChange={(e) => update('confirmPassword', e.target.value)} required />
            </div>
            <button className="btn btn-primary" type="submit">Next {Icons.arrowRight}</button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleNext} style={{ marginTop: 24 }}>
            <div className="form-group">
              <label className="form-label">{Icons.calendar} Date of Birth <span className="required">*</span></label>
              <input className="form-input" type="date" value={form.dob}
                onChange={(e) => update('dob', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">{Icons.phone} Contact Number <span className="required">*</span></label>
              <input className="form-input" placeholder="09171234567" value={form.contact}
                onChange={(e) => update('contact', e.target.value)} required />
              <p className="form-hint">Format: 09XXXXXXXXX</p>
            </div>
            <div className="form-group">
              <label className="form-label">{Icons.pin} Complete Address <span className="required">*</span></label>
              <input className="form-input" placeholder="Purok, Barangay Lagao, General Santos City" value={form.address}
                onChange={(e) => update('address', e.target.value)} required />
            </div>
            <div className="btn-row">
              <button className="btn btn-outline" type="button" onClick={() => setStep(1)}>
                {Icons.arrowLeft} Back
              </button>
              <button className="btn btn-primary" type="submit">Next {Icons.arrowRight}</button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleSubmit} style={{ marginTop: 24 }}>
            <div className="review-section">
              <svg className="review-check" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="11" stroke="#16a34a" strokeWidth="2"/>
                <polyline points="8 12 11 15 16 9" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Review Your Information</h2>
              <p style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 16 }}>Please verify all details before submitting</p>
            </div>

            <div className="review-card">
              <div className="review-row">
                <div className="review-label">Full Name</div>
                <div className="review-value">{form.fullName || '—'}</div>
              </div>
              <div className="review-row">
                <div className="review-label">Email</div>
                <div className="review-value">{form.email || '—'}</div>
              </div>
              <div className="review-row">
                <div className="review-label">Date of Birth</div>
                <div className="review-value">
                  {form.dob ? new Date(form.dob).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '—'}
                </div>
              </div>
              <div className="review-row">
                <div className="review-label">Contact Number</div>
                <div className="review-value">{form.contact || '—'}</div>
              </div>
              <div className="review-row">
                <div className="review-label">Address</div>
                <div className="review-value">{form.address || '—'}</div>
              </div>
            </div>

            <div className="terms-box">
              <span>📋</span>
              <div>
                <strong>Terms and Conditions</strong>
                <p>By registering, you agree to provide accurate information and comply with barangay regulations.</p>
              </div>
            </div>

            <div className="btn-row">
              <button className="btn btn-outline" type="button" onClick={() => setStep(2)}>
                {Icons.arrowLeft} Back
              </button>
              <button className="btn btn-blue" type="submit">
                {Icons.check} Register
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
