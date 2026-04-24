import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { useAuth } from '../context/AuthContext'
import { teamAPI } from '../services/api'

export default function Teams() {
  const { user } = useAuth()
  const [teams, setTeams] = useState([])
  const [myTeams, setMyTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [activeView, setActiveView] = useState('all')
  const [form, setForm] = useState({ name: '' })
  const [selectedTeam, setSelectedTeam] = useState(null)
  const [playerForm, setPlayerForm] = useState({ name: '', role: 'Batsman', jerseyNumber: '' })
  const navigate = useNavigate()

  useEffect(() => { loadTeams() }, [])

  const loadTeams = async () => {
    try {
      setLoading(true);
      const [a, m] = await Promise.all([teamAPI.getAll(), teamAPI.getMyTeams()]);
      if(a.success) setTeams(a.teams||[]);
      if(m.success) setMyTeams(m.teams||[]);
    } catch(e){ console.error(e) } finally { setLoading(false) }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      const res = await teamAPI.create({ name: form.name, captainId: user?.id||localStorage.getItem('userId'), captainName: user?.fullName||localStorage.getItem('userName') })
      if (res.success) { setShowCreate(false); setForm({ name:'' }); loadTeams() }
    } catch(err){ alert(err.message) }
  }

  const handleDeleteTeam = async (teamId) => {
    if(!window.confirm('Are you sure you want to delete this team?')) return;
    try {
      const res = await teamAPI.deleteTeam(teamId, user?.id || localStorage.getItem('userId'));
      if(res.success) { setSelectedTeam(null); loadTeams() }
    } catch(err) { alert(err.message) }
  }

  const handleMakeCaptain = async (teamId, playerId) => {
    if(!window.confirm('Are you sure you want to make this player the new captain?')) return;
    try {
      const res = await teamAPI.updateCaptain(teamId, playerId, user?.id || localStorage.getItem('userId'));
      if(res.success) {
        alert('Captain updated!');
        loadTeams();
        setSelectedTeam(res.team);
      }
    } catch(err) { alert(err.message) }
  }

  const handleAddPlayer = async (e) => {
    e.preventDefault()
    if(!selectedTeam) return
    try {
      const jNum = Number(playerForm.jerseyNumber)||0;
      if (jNum < 0 || jNum > 1000) { alert('Jersey number must be between 0 and 1000'); return; }
      const res = await teamAPI.addPlayer(selectedTeam._id, { ...playerForm, jerseyNumber: jNum, captainId: user?.id||localStorage.getItem('userId') })
      if(res.success){ setPlayerForm({ name:'', role:'Batsman', jerseyNumber:'' }); loadTeams(); setSelectedTeam(res.team) }
    } catch(err){ alert(err.message) }
  }

  const handleRemovePlayer = async (teamId, name) => {
    try { await teamAPI.removePlayer(teamId, name, user?.id || localStorage.getItem('userId')); loadTeams(); if(selectedTeam?._id===teamId){ const r=await teamAPI.getById(teamId); if(r.success) setSelectedTeam(r.team) } }
    catch(err){ alert(err.message) }
  }

  const displayTeams = activeView==='my' ? myTeams : teams

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.content}>
        <div style={s.header}>
          <h1 style={s.title}>👥 Teams</h1>
          <div style={s.viewTabs} className="glass-card">
            <button onClick={()=>setActiveView('all')} style={{...s.viewTab,...(activeView==='all'?s.viewTabActive:{})}}>All Teams</button>
            <button onClick={()=>setActiveView('my')} style={{...s.viewTab,...(activeView==='my'?s.viewTabActive:{})}}>My Teams</button>
          </div>
        </div>

        <button onClick={()=>setShowCreate(!showCreate)} className="btn-primary" style={{marginBottom:'14px',width:'100%'}}>
          {showCreate?'Cancel':'+ Create Team'}
        </button>

        {showCreate && (
          <form onSubmit={handleCreate} style={s.createForm} className="glass-card fade-in">
            <h3 style={{marginBottom:'10px',color:'#10b981'}}>Create New Team</h3>
            <input placeholder="Team Name" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} className="input-field" required style={{marginBottom:'12px'}} />
            <p style={{fontSize:'0.85rem', color:'#6b7280', marginBottom:'12px'}}>Note: You will be automatically assigned as the team captain.</p>
            <button type="submit" className="btn-primary" style={{width:'100%'}}>Create Team</button>
          </form>
        )}

        {loading ? <div className="loading-spinner" style={{margin:'50px auto'}}></div> : (
          <div style={s.grid}>
            {displayTeams.length===0 ? <div className="empty-state"><p>No teams found.</p></div> : displayTeams.map(t=>(
              <div key={t._id} style={s.card} className="glass-card" onClick={()=>setSelectedTeam(t)}>
                <div style={s.cardHeader}>
                  <div style={s.teamIcon}>{t.name.charAt(0).toUpperCase()}</div>
                  <div style={{flex:1}}>
                    <h3 style={{fontSize:'1.05rem',fontWeight:800, color:'#1f2937'}}>{t.name}</h3>
                    <p style={{fontSize:'0.8rem',color:'#111827', fontWeight: 600}}>Captain: <span style={{color: '#000000', fontWeight: 800}}>{t.captain?.fullName||t.captain?.username||'N/A'}</span></p>
                  </div>
                </div>
                <div style={s.teamStats}>
                  <div style={s.stat}><span style={s.statVal}>{t.players?.length||0}</span><span style={s.statLabel}>Players</span></div>
                  <div style={s.stat}><span style={s.statVal}>{t.stats?.matchesPlayed||0}</span><span style={s.statLabel}>Matches</span></div>
                  <div style={s.stat}><span style={s.statVal}>{t.stats?.wins||0}</span><span style={s.statLabel}>Wins</span></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedTeam && (
          <div style={s.modalOverlay} onClick={()=>setSelectedTeam(null)}>
            <div style={s.modal} onClick={e=>e.stopPropagation()} className="glass-card fade-in">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'16px'}}>
                <h2 style={{color: '#1f2937', fontWeight: 800}}>{selectedTeam.name}</h2>
                <button onClick={()=>setSelectedTeam(null)} style={{background:'none',border:'none',color:'#9ca3af',fontSize:'1.5rem',cursor:'pointer'}}>×</button>
              </div>

              {(user?.id===(selectedTeam.captain?._id||selectedTeam.captain)) && (
                <button onClick={(e) => { e.stopPropagation(); handleDeleteTeam(selectedTeam._id); }} className="btn-danger" style={{width:'100%', marginBottom:'16px', padding: '8px', fontSize: '0.85rem'}}>
                  🗑️ Delete Team
                </button>
              )}

              <h4 style={{color:'#10b981',marginBottom:'8px'}}>Squad ({selectedTeam.players?.length||0})</h4>
              <div style={{display:'flex',flexDirection:'column',gap:'6px',marginBottom:'16px',maxHeight:'220px',overflowY:'auto'}}>
                {(selectedTeam.players||[]).map((p,i)=>{
                  const isCaptain = (selectedTeam.captain?._id || selectedTeam.captain) === (p.user?._id || p.user);
                  return (
                  <div key={i} style={s.playerRow}>
                    <div style={s.playerAvatar}>{(p.name||'?').charAt(0).toUpperCase()}</div>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:800,fontSize:'0.9rem', color: '#000000'}}>
                        {p.name} {isCaptain && <span style={{color:'#d97706', fontSize:'0.75rem', marginLeft:'4px'}}>⭐ (C)</span>}
                      </div>
                      <div style={{fontSize:'0.8rem',color:'#111827', fontWeight: 600}}>{p.role} {p.jerseyNumber?`• #${p.jerseyNumber}`:''}</div>
                    </div>
                    {(user?.id===(selectedTeam.captain?._id||selectedTeam.captain)) && !isCaptain && (
                      <div style={{display:'flex', gap:'4px', flexDirection: 'column'}}>
                        {p.user && (
                           <button onClick={(e)=>{e.stopPropagation(); handleMakeCaptain(selectedTeam._id, p.user._id||p.user)}} style={{background:'#fffbeb',color:'#d97706',border:'1px solid #fde68a',borderRadius:'6px',padding:'4px 6px',fontSize:'0.65rem',cursor:'pointer', whiteSpace: 'nowrap', fontWeight: 600}}>⭐ Make Captain</button>
                        )}
                        <button onClick={(e)=>{e.stopPropagation(); handleRemovePlayer(selectedTeam._id,p.name)}} style={{background:'#fef2f2',color:'#dc2626',border:'1px solid #fecaca',borderRadius:'6px',padding:'4px 6px',fontSize:'0.65rem',cursor:'pointer', fontWeight: 600}}>Remove</button>
                      </div>
                    )}
                  </div>
                )})}
              </div>
              {(user?.id===(selectedTeam.captain?._id||selectedTeam.captain))&&(
                <form onSubmit={handleAddPlayer} style={{borderTop:'1px solid #e2e8f0',paddingTop:'14px'}}>
                  <h4 style={{color:'#7c3aed',marginBottom:'8px'}}>Add Player</h4>
                  <input placeholder="Player Name" value={playerForm.name} onChange={e=>setPlayerForm(p=>({...p,name:e.target.value}))} className="input-field" required style={{marginBottom:'6px'}} />
                  <div style={{display:'flex',gap:'8px',marginBottom:'10px'}}>
                    <select value={playerForm.role} onChange={e=>setPlayerForm(p=>({...p,role:e.target.value}))} className="input-field">
                      <option value="Batsman">Batsman</option><option value="Bowler">Bowler</option><option value="All-rounder">All-rounder</option><option value="Wicketkeeper">Wicketkeeper</option>
                    </select>
                    <input placeholder="No." type="number" min="0" max="1000" value={playerForm.jerseyNumber} onChange={e=>setPlayerForm(p=>({...p,jerseyNumber:e.target.value}))} className="input-field" style={{maxWidth:'80px'}} />
                  </div>
                  <button type="submit" className="btn-primary" style={{width:'100%'}}>Add to Squad</button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  )
}

const s = {
  page: { minHeight:'100vh', background:'#f5f7fa' },
  content: { paddingTop:'76px', paddingBottom:'76px', maxWidth:'880px', margin:'0 auto', padding:'76px 16px 76px' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px', flexWrap:'wrap', gap:'10px' },
  title: { fontSize:'1.4rem', fontWeight:800, color: '#1f2937' },
  viewTabs: { display:'flex', gap:'4px', padding:'4px', borderRadius:'10px', background: '#ffffff' },
  viewTab: { padding:'7px 14px', borderRadius:'8px', background:'transparent', color:'#6b7280', fontWeight:600, fontSize:'0.8rem', border:'none', cursor:'pointer' },
  viewTabActive: { background:'#ecfdf5', color:'#10b981' },
  createForm: { padding:'20px', marginBottom:'16px', background: '#ffffff' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:'12px' },
  card: { padding:'18px', cursor:'pointer', background: '#ffffff' },
  cardHeader: { display:'flex', alignItems:'center', gap:'12px', marginBottom:'14px' },
  teamIcon: { width:'48px', height:'48px', borderRadius:'12px', background:'#ecfdf5', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem', fontWeight:800, color:'#10b981' },
  teamStats: { display:'flex', justifyContent:'space-around', padding:'12px 0 0', borderTop:'1px solid #f3f4f6' },
  stat: { textAlign:'center' },
  statVal: { display:'block', fontSize:'1.2rem', fontWeight:800, color:'#10b981' },
  statLabel: { fontSize:'0.68rem', color:'#6b7280', textTransform:'uppercase', fontWeight: 600 },
  modalOverlay: { position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:2000, padding:'16px' },
  modal: { width:'100%', maxWidth:'480px', padding:'28px', maxHeight:'85vh', overflowY:'auto', background: '#ffffff' },
  playerRow: { display:'flex', alignItems:'center', gap:'10px', padding:'10px', background:'#f8fafc', borderRadius:'8px', border: '1px solid #f1f5f9' },
  playerAvatar: { width:'36px', height:'36px', borderRadius:'50%', background:'#10b981', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'0.8rem' },
}
