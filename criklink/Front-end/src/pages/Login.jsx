import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { userAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('Please fill in all fields'); return }
    try {
      setLoading(true)
      const res = await userAPI.login({ email, password })
      login(res.user, res.token)
      navigate('/home')
    } catch (err) { setError(err.message || 'Login failed') }
    finally { setLoading(false) }
  }

  return (
    <div style={s.container}>
      <div style={{...s.orb, top: '-10%', left: '-10%', background: 'radial-gradient(circle, rgba(16,185,129,0.1) 0%, transparent 70%)'}}></div>
      <div style={{...s.orb, bottom: '-10%', right: '-10%', background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)'}}></div>

      <div style={s.card} className="glass-card fade-in">
        <div style={s.logoSection}>
          <span style={{ fontSize: '3rem' }}>🏏</span>
          <h1 style={s.title}>CrikLink</h1>
          <p style={s.subtitle}>Connect • Play • Score</p>
        </div>
        <form onSubmit={handleSubmit} style={s.form}>
          {error && <div style={s.error}>{error}</div>}
          <div style={s.field}>
            <label style={s.label}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" className="input-field" />
          </div>
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="input-field" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '12px', fontSize: '1rem', marginTop: '8px' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p style={s.footer}>
          Don't have an account? <Link to="/register" style={{ color: '#10b981', fontWeight: 600 }}>Create Account</Link>
        </p>
      </div>
    </div>
  )
}

const s = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f7fa', padding: '20px', position: 'relative', overflow: 'hidden' },
  orb: { position: 'absolute', width: '600px', height: '600px', borderRadius: '50%', zIndex: 0, pointerEvents: 'none' },
  card: { width: '100%', maxWidth: '400px', padding: '40px 32px', zIndex: 1, position: 'relative', background: '#ffffff' },
  logoSection: { textAlign: 'center', marginBottom: '32px' },
  title: { fontSize: '2rem', fontWeight: 800, color: '#10b981', margin: '8px 0 4px', letterSpacing: '-0.5px' },
  subtitle: { color: '#9ca3af', fontSize: '0.85rem', letterSpacing: '2px', textTransform: 'uppercase' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '4px' },
  label: { fontSize: '0.85rem', fontWeight: 600, color: '#4a5568' },
  error: { background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', padding: '10px', borderRadius: '8px', fontSize: '0.85rem' },
  footer: { textAlign: 'center', marginTop: '20px', color: '#6b7280', fontSize: '0.9rem' },
}
