import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const navItems = [
  { path: '/home', label: 'Home', icon: '🏠' },
  { path: '/grounds', label: 'Grounds', icon: '🏟️' },
  { path: '/teams', label: 'Teams', icon: '👥' },
  { path: '/tournaments', label: 'Tournaments', icon: '🏆' },
  { path: '/matches', label: 'Matches', icon: '🏏' },
]

export default function BottomNav() {
  const location = useLocation()
  return (
    <div style={s.container}>
      {navItems.map(item => {
        const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/')
        return (
          <Link key={item.path} to={item.path} style={{...s.item, color: isActive ? '#059669' : '#4b5563', background: isActive ? '#ecfdf5' : 'transparent'}}>
            <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
            <span style={{ fontSize: '0.65rem', fontWeight: isActive ? 700 : 500 }}>{item.label}</span>
          </Link>
        )
      })}
    </div>
  )
}

const s = {
  container: { position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 1000, background: '#ffffff', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '6px 0 10px', height: '62px' },
  item: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', textDecoration: 'none', padding: '4px 12px', borderRadius: '10px', transition: 'all 0.2s' },
}
