import { useEffect, useState } from 'react'
import LoginPage from './components/LoginPage'
import RegisterPage from './components/RegisterPage'
import ResidentDashboard from './components/ResidentDashboard'
import AdminDashboard from './components/AdminDashboard'
import RequestForm from './components/RequestForm'
import RequestDetail from './components/RequestDetail'
import { apiRequest } from './api'

export default function App() {
  const [page, setPage] = useState('login')
  const [user, setUser] = useState(null)
  const [requests, setRequests] = useState([])
  const [toast, setToast] = useState(null)
  const [selectedReq, setSelectedReq] = useState(null)
  const [loading, setLoading] = useState(false)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const loadRequests = async (nextUser) => {
    if (!nextUser) {
      setRequests([])
      return
    }

    const path = nextUser.role === 'admin'
      ? '/requests/all'
      : `/requests?email=${encodeURIComponent(nextUser.email)}`
    const data = await apiRequest(path)
    setRequests(data.requests || [])
  }

  const handleLogin = async (email, password) => {
    setLoading(true)
    try {
      const data = await apiRequest('/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      })
      const nextUser = data.user
      await loadRequests(nextUser)
      setUser(nextUser)
      setPage(nextUser.role === 'admin' ? 'admin' : 'dashboard')
      showToast(`Welcome, ${nextUser.name}!`)
    } catch (error) {
      showToast(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setUser(null)
    setRequests([])
    setSelectedReq(null)
    setPage('login')
  }

  const handleSubmitRequest = async (req) => {
    if (!user) {
      return
    }

    setLoading(true)
    try {
      const data = await apiRequest('/requests', {
        method: 'POST',
        body: JSON.stringify({
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          type: req.type,
          purpose: req.purpose,
          notes: req.notes,
          address: user.address || req.address || 'Barangay Lagao, General Santos City'
        })
      })
      setRequests(prev => [data.request, ...prev])
      setPage(user.role === 'admin' ? 'admin' : 'dashboard')
      showToast('Request submitted successfully!')
    } catch (error) {
      showToast(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (reqId, newStatus) => {
    setLoading(true)
    try {
      const data = await apiRequest(`/requests/${encodeURIComponent(reqId)}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      })
      setRequests(prev => prev.map((request) => (
        request.id === reqId ? data.request : request
      )))
      setSelectedReq((current) => (current && current.id === reqId ? data.request : current))
      showToast(`Request ${reqId} ${newStatus}!`)
    } catch (error) {
      showToast(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (data) => {
    if (data.password !== data.confirmPassword) {
      showToast('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      const response = await apiRequest('/register', {
        method: 'POST',
        body: JSON.stringify(data)
      })
      setUser(response.user)
      setRequests([])
      setPage('dashboard')
      showToast('Account created successfully!')
    } catch (error) {
      showToast(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (page !== 'detail') {
      return
    }

    const updatedSelection = requests.find((request) => request.id === selectedReq?.id)
    if (updatedSelection) {
      setSelectedReq(updatedSelection)
    }
  }, [page, requests, selectedReq])

  const renderPage = () => {
    switch (page) {
      case 'login':
        return <LoginPage onLogin={handleLogin} onRegister={() => setPage('register')} />
      case 'register':
        return <RegisterPage onBack={() => setPage('login')} onRegister={handleRegister} />
      case 'dashboard':
        return (
          <ResidentDashboard
            user={user}
            requests={requests.filter(r => r.userEmail === user.email)}
            onLogout={handleLogout}
            onNewRequest={() => setPage('newrequest')}
            onViewRequest={(r) => { setSelectedReq(r); setPage('detail') }}
          />
        )
      case 'newrequest':
        return <RequestForm onBack={() => setPage('dashboard')} onSubmit={handleSubmitRequest} />
      case 'detail':
        return <RequestDetail request={selectedReq} onBack={() => setPage('dashboard')} />
      case 'admin':
        return (
          <AdminDashboard
            user={user}
            requests={requests}
            onLogout={handleLogout}
            onStatusUpdate={handleStatusUpdate}
          />
        )
      default:
        return <LoginPage onLogin={handleLogin} onRegister={() => setPage('register')} />
    }
  }

  return (
    <div className="app-wrapper">
      {renderPage()}
      {loading && (
        <div className="toast" style={{ bottom: 88 }}>
          Syncing with server...
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
