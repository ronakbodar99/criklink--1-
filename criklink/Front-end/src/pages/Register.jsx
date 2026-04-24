import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { userAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '', phone: '', userType: 'player', groundName: '', groundLocation: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.fullName || !form.email || !form.password || !form.phone) { setError('Please fill all required fields'); return }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    if (form.userType === 'groundOwner' && (!form.groundName || !form.groundLocation)) { setError('Ground name and location required for ground owners'); return }

    try {
      setLoading(true)
      const res = await userAPI.register({
        username: form.email.split('@')[0], email: form.email, password: form.password,
        phone: form.phone, fullName: form.fullName, userType: form.userType,
        groundName: form.groundName, groundLocation: form.groundLocation
      })
      login(res.user, res.token)
      navigate('/home')
    } catch (err) { setError(err.message || 'Registration failed') }
    finally { setLoading(false) }
  }

  return (
    <div style={s.container}>
      <div style={{...s.orb, top: '-5%', right: '-5%', background: 'radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 60%)'}}></div>
      <div style={{...s.orb, bottom: '-10%', left: '-10%', background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 60%)'}}></div>

      <div style={s.card} className="glass-card fade-in">
        <div style={s.logoSection}>
          <span style={{ fontSize: '2.5rem' }}>🏏</span>
          <h1 style={s.title}>Join CrikLink</h1>
          <p style={s.subtitle}>Create your cricket profile</p>
        </div>

        <form onSubmit={handleSubmit} style={s.form}>
          {error && <div style={s.error}>{error}</div>}

          <div style={s.toggleRow}>
            <button type="button" onClick={() => setForm(p => ({...p, userType:'player'}))} style={{...s.toggleBtn, ...(form.userType==='player' ? s.toggleActive : {})}}>
              🏏 Player
            </button>
            <button type="button" onClick={() => setForm(p => ({...p, userType:'groundOwner'}))} style={{...s.toggleBtn, ...(form.userType==='groundOwner' ? s.toggleActiveP : {})}}>
              🏟️ Ground Owner
            </button>
          </div>

          <div style={s.field}>
            <label style={s.label}>Full Name *</label>
            <input name="fullName" value={form.fullName} onChange={handleChange} placeholder="Your full name" className="input-field" />
          </div>

          <div style={s.field}>
            <label style={s.label}>Email *</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="your@email.com" className="input-field" />
          </div>

          <div style={s.row}>
            <div style={s.field}>
              <label style={s.label}>Password *</label>
              <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 6 chars" className="input-field" />
            </div>
            <div style={s.field}>
              <label style={s.label}>Confirm *</label>
              <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat" className="input-field" />
            </div>
          </div>

          <div style={s.field}>
            <label style={s.label}>Phone *</label>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 9876543210" className="input-field" />
          </div>

          {form.userType === 'groundOwner' && (
            <div className="fade-in" style={s.ownerFields}>
              <div style={s.field}>
                <label style={s.label}>Ground Name *</label>
                <input name="groundName" value={form.groundName} onChange={handleChange} placeholder="e.g. City Cricket Ground" className="input-field" />
              </div>
              <div style={{...s.field, marginTop: '10px'}}>
                <label style={s.label}>Ground Location *</label>
                <input name="groundLocation" value={form.groundLocation} onChange={handleChange} placeholder="e.g. Downtown, Mumbai" className="input-field" />
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '12px', fontSize: '1rem', marginTop: '6px' }}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p style={s.footer}>
          Already have an account? <Link to="/login" style={{ color: '#10b981', fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  )
}

const s = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f7fa', padding: '20px', position: 'relative', overflow: 'hidden' },
  orb: { position: 'absolute', width: '500px', height: '500px', borderRadius: '50%', zIndex: 0, pointerEvents: 'none' },
  card: { width: '100%', maxWidth: '460px', padding: '36px 32px', zIndex: 1, position: 'relative', maxHeight: '90vh', overflowY: 'auto', background: '#ffffff' },
  logoSection: { textAlign: 'center', marginBottom: '24px' },
  title: { fontSize: '1.8rem', fontWeight: 800, color: '#10b981', margin: '8px 0 4px' },
  subtitle: { color: '#6b7280', fontSize: '0.85rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '14px' },
  field: { display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 },
  label: { fontSize: '0.8rem', fontWeight: 600, color: '#4a5568' },
  row: { display: 'flex', gap: '10px' },
  toggleRow: { display: 'flex', gap: '6px', background: '#f1f5f9', borderRadius: '10px', padding: '4px' },
  toggleBtn: { flex: 1, padding: '10px', borderRadius: '8px', background: 'transparent', color: '#64748b', fontWeight: 600, fontSize: '0.85rem', border: 'none', cursor: 'pointer', transition: 'all 0.2s' },
  toggleActive: { background: '#ffffff', color: '#10b981', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  toggleActiveP: { background: '#ffffff', color: '#7c3aed', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  ownerFields: { background: '#f8fafc', border: '1px solid #e2e8f0', padding: '14px', borderRadius: '12px' },
  error: { background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', padding: '10px', borderRadius: '8px', fontSize: '0.85rem' },
  footer: { textAlign: 'center', marginTop: '18px', color: '#6b7280', fontSize: '0.9rem' },
}
