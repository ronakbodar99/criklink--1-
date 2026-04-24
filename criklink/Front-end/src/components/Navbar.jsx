import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <nav style={s.nav}>
      <Link to="/home" style={s.logo}>
        <span style={{ fontSize: '1.4rem' }}>🏏</span>
        <span style={s.logoText}>CrikLink</span>
      </Link>
      <div style={s.right}>
        {user && <span style={s.userName}>{user.fullName || user.username}</span>}
        {user?.userType === 'groundOwner' && <span style={s.ownerBadge}>Owner</span>}
        <Link to="/profile" style={s.avatar}>
          {(user?.fullName || user?.username || 'U').charAt(0).toUpperCase()}
        </Link>
        <button onClick={handleLogout} style={s.logoutBtn}>Logout</button>
      </div>
    </nav>
  )
}

const s = {
  nav: { position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', padding: '0 20px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  logo: { textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' },
  logoText: { fontSize: '1.3rem', fontWeight: 800, color: '#10b981' },
  right: { display: 'flex', alignItems: 'center', gap: '10px' },
  userName: { color: '#4a5568', fontSize: '0.85rem', fontWeight: 600 },
  ownerBadge: { background: '#f3e8ff', color: '#7c3aed', padding: '2px 8px', borderRadius: '10px', fontSize: '0.7rem', fontWeight: 600 },
  avatar: { width: '34px', height: '34px', borderRadius: '50%', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none' },
  logoutBtn: { background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', borderRadius: '8px', padding: '6px 12px', fontSize: '0.8rem', fontWeight: 500, cursor: 'pointer' },
}
