import React, { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { useAuth } from '../context/AuthContext'
import { userAPI } from '../services/api'
import { useNavigate, useParams } from 'react-router-dom'

export default function Profile() {
  const { user, logout } = useAuth()
  const { id: viewUserId } = useParams()  // present when viewing another player's profile
  const myId = user?.id || localStorage.getItem('userId')
  const isOwnProfile = !viewUserId || viewUserId === myId

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ fullName: '', phone: '', bio: '' })
  const navigate = useNavigate()

  useEffect(() => { loadProfile() }, [viewUserId])
  const loadProfile = async () => {
    try {
      setLoading(true)
      const targetId = isOwnProfile ? myId : viewUserId
      const res = await userAPI.getProfile(targetId)
      if (res.success) {
        setProfile(res.user)
        setForm({ fullName: res.user.fullName || '', phone: res.user.phone || '', bio: res.user.bio || '' })
      }
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }
  const handleUpdate = async (e) => {
    e.preventDefault()
    try { const res = await userAPI.updateProfile(form); if (res.success) { setProfile(res.user); setEditing(false); alert('Profile updated!') } }
    catch (err) { alert(err.message) }
  }
  const doLogout = () => { logout(); navigate('/login') }

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.content}>
        {loading ? <div className="loading-spinner" style={{ margin: '50px auto' }}></div> : profile ? (
          <>
            <div className="glass-card fade-in" style={{ padding: '30px', textAlign: 'center', marginBottom: '16px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white' }}>
              <div style={s.avatar}>{profile.fullName?.charAt(0).toUpperCase()}</div>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '4px' }}>{profile.fullName}</h2>
              <p style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '12px' }}>{profile.email}</p>
              <div style={{ display: 'inline-block', padding: '4px 12px', background: 'rgba(255,255,255,0.2)', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, backdropFilter: 'blur(4px)' }}>
                {profile.userType === 'player' ? '🏏 Player' : profile.userType === 'groundOwner' ? '🏟️ Ground Owner' : '👤 User'}
              </div>
            </div>

            {isOwnProfile ? (
              editing ? (
                <form onSubmit={handleUpdate} className="glass-card fade-in" style={{ padding: '24px', marginBottom: '16px', background: '#ffffff' }}>
                  <h3 style={{ marginBottom: '16px', color: '#1f2937' }}>Edit Profile</h3>
                  <label style={s.fl}>Full Name</label>
                  <input value={form.fullName} onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))} className="input-field" style={s.fi} required />
                  <label style={s.fl}>Phone Number</label>
                  <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className="input-field" style={s.fi} />
                  <label style={s.fl}>Bio</label>
                  <textarea value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} className="input-field" rows="3" style={{ ...s.fi, resize: 'none' }} placeholder="Tell us about yourself..." />
                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button type="button" onClick={() => setEditing(false)} className="btn-secondary" style={{ flex: 1 }}>Cancel</button>
                    <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save</button>
                  </div>
                </form>
              ) : (
                <div className="glass-card fade-in" style={{ padding: '24px', marginBottom: '16px', background: '#ffffff' }}>
                  <div style={s.infoRow}><span style={s.infoLabel}>Phone</span><span style={s.infoVal}>{profile.phone || 'Not provided'}</span></div>
                  <div style={s.infoRow}><span style={s.infoLabel}>Bio</span><span style={s.infoVal}>{profile.bio || 'No bio yet.'}</span></div>
                  <div style={s.infoRow}><span style={s.infoLabel}>Joined</span><span style={s.infoVal}>{new Date(profile.createdAt).toLocaleDateString()}</span></div>
                  <button onClick={() => setEditing(true)} className="btn-primary" style={{ width: '100%', marginTop: '16px' }}>Edit Profile</button>
                </div>
              )
            ) : (
              <div className="glass-card fade-in" style={{ padding: '24px', marginBottom: '16px', background: '#ffffff' }}>
                <div style={s.infoRow}><span style={s.infoLabel}>Bio</span><span style={s.infoVal}>{profile.bio || 'No bio yet.'}</span></div>
                <div style={s.infoRow}><span style={s.infoLabel}>User Type</span><span style={s.infoVal}>{profile.userType === 'groundOwner' ? '🏟️ Ground Owner' : '🏏 Player'}</span></div>
                <div style={s.infoRow}><span style={s.infoLabel}>Joined</span><span style={s.infoVal}>{new Date(profile.createdAt).toLocaleDateString()}</span></div>
                <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                  <button onClick={() => navigate(-1)} className="btn-secondary" style={{ flex: 1 }}>← Back</button>
                  <button onClick={() => navigate(`/chat/${viewUserId}`)} className="btn-primary" style={{ flex: 1 }}>💬 Chat</button>
                </div>
              </div>
            )}

            {isOwnProfile && (
              <button onClick={doLogout} className="btn-danger" style={{ width: '100%', padding: '14px', fontSize: '1rem', marginTop: '20px' }}>Logout</button>
            )}
          </>
        ) : <div className="empty-state"><p>Failed to load profile.</p><button onClick={doLogout} className="btn-secondary" style={{ marginTop: '10px' }}>Logout</button></div>}
      </div>
      <BottomNav />
    </div>
  )
}

const s = {
  page: { minHeight: '100vh', background: '#f5f7fa' },
  content: { paddingTop: '76px', paddingBottom: '76px', maxWidth: '580px', margin: '0 auto', padding: '76px 16px 76px' },
  avatar: { width: '80px', height: '80px', borderRadius: '50%', background: 'white', color: '#10b981', fontSize: '2.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' },
  fi: { marginBottom: '12px' },
  fl: { fontSize: '0.8rem', fontWeight: 600, color: '#4a5568', display: 'block', marginBottom: '4px' },
  infoRow: { display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '16px', borderBottom: '1px solid #f3f4f6', paddingBottom: '12px' },
  infoLabel: { fontSize: '0.8rem', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px' },
  infoVal: { fontSize: '1rem', color: '#1f2937', fontWeight: 500 },
}
