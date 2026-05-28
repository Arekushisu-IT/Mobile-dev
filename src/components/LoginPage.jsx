import { useState } from 'react'
import { Icons } from './Icons'

export default function LoginPage({ onLogin, onRegister }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (email.trim()) onLogin(email.trim(), password)
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-icon">
          {Icons.docIcon}
        </div>
        <h1>Barangay Lagao</h1>
        <p className="subtitle">Clearance and Certificate Request System</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              id="login-email"
              className="form-input"
              type="email"
              placeholder="your.email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              id="login-password"
              className="form-input"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button id="login-submit" className="btn btn-primary" type="submit">
            {Icons.login} Sign In
          </button>
        </form>

        <p style={{ marginTop: 16, textAlign: 'center' }}>
          <button className="link" onClick={onRegister}>
            Don't have an account? Register here
          </button>
        </p>


      </div>
    </div>
  )
}
