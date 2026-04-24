import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { useAuth } from '../context/AuthContext'
import { tournamentAPI, teamAPI } from '../services/api'

export default function Tournaments() {
  const { user } = useAuth()
  const [tournaments, setTournaments] = useState([])
  const [myTeams, setMyTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name:'', startDate:'', endDate:'', maxTeams:'8', prize:'', format:'T20', oversPerInning:'20', entryFee:'0', description:'', location:'' })
  const [selectedTournament, setSelectedTournament] = useState(null)
  const [registerTeamId, setRegisterTeamId] = useState('')
  const navigate = useNavigate()

  useEffect(() => { loadData() }, [])
  const loadData = async () => {
    try { setLoading(true); const [t,tm]=await Promise.all([tournamentAPI.getAll(),teamAPI.getMyTeams()]); if(t.success) setTournaments(t.tournaments||[]); if(tm.success) setMyTeams(tm.teams||[]) }
    catch(e){console.error(e)} finally{setLoading(false)}
  }
  const handleCreate = async (e) => {
    e.preventDefault()
    try { const res=await tournamentAPI.create({...form, maxTeams:Number(form.maxTeams), oversPerInning:Number(form.oversPerInning), entryFee:Number(form.entryFee), organizerId:user?.id||localStorage.getItem('userId')}); if(res.success){setShowCreate(false);loadData()} }
    catch(err){alert(err.message)}
  }
  const handleRegister = async () => {
    if(!registerTeamId||!selectedTournament) return
    try { const res=await tournamentAPI.registerTeam(selectedTournament._id,registerTeamId); if(res.success){alert('Team registered!');setSelectedTournament(null);loadData()} }
    catch(err){alert(err.message)}
  }

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.content}>
        <h1 style={s.title}>🏆 Tournaments</h1>
        {user?.userType==='groundOwner' && (
          <button onClick={()=>setShowCreate(!showCreate)} className="btn-primary" style={{marginBottom:'14px',width:'100%'}}>{showCreate?'Cancel':'+ Create Tournament'}</button>
        )}
        {showCreate && (
          <form onSubmit={handleCreate} style={s.createForm} className="glass-card fade-in">
            <h3 style={{marginBottom:'12px',color:'#f59e0b'}}>🏆 Create Tournament</h3>
            <input placeholder="Tournament Name" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} className="input-field" required style={s.fi} />
            <div style={s.row}>
              <div style={{flex:1}}><label style={s.fl}>Start Date</label><input type="date" value={form.startDate} onChange={e=>setForm(p=>({...p,startDate:e.target.value}))} className="input-field" required /></div>
              <div style={{flex:1}}><label style={s.fl}>End Date</label><input type="date" value={form.endDate} onChange={e=>setForm(p=>({...p,endDate:e.target.value}))} className="input-field" required /></div>
            </div>
            <div style={s.row}>
              <div style={{flex:1}}><label style={s.fl}>Max Teams</label><input type="number" value={form.maxTeams} onChange={e=>setForm(p=>({...p,maxTeams:e.target.value}))} className="input-field" /></div>
              <div style={{flex:1}}><label style={s.fl}>Entry Fee (₹)</label><input type="number" value={form.entryFee} onChange={e=>setForm(p=>({...p,entryFee:e.target.value}))} className="input-field" /></div>
            </div>
            <div style={s.row}>
              <div style={{flex:1}}>
                <label style={s.fl}>Format</label>
                <select value={form.format} onChange={e=>setForm(p=>({...p,format:e.target.value}))} className="input-field">
                  <option value="T20">T20</option><option value="T10">T10</option><option value="ODI">ODI</option><option value="Custom">Custom</option>
                </select>
              </div>
              <div style={{flex:1}}><label style={s.fl}>Overs</label><input type="number" value={form.oversPerInning} onChange={e=>setForm(p=>({...p,oversPerInning:e.target.value}))} className="input-field" /></div>
            </div>
            <input placeholder="Prize (e.g. ₹50,000)" value={form.prize} onChange={e=>setForm(p=>({...p,prize:e.target.value}))} className="input-field" style={s.fi} />
            <input placeholder="Location" value={form.location} onChange={e=>setForm(p=>({...p,location:e.target.value}))} className="input-field" style={s.fi} />
            <textarea placeholder="Description" value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} className="input-field" rows="2" style={{...s.fi,resize:'none'}} />
            <button type="submit" className="btn-primary" style={{width:'100%'}}>Create Tournament</button>
          </form>
        )}
        {loading ? <div className="loading-spinner" style={{margin:'50px auto'}}></div> : (
          <div style={s.list}>
            {tournaments.length===0 ? <div className="empty-state"><p>No tournaments available yet.</p></div> : tournaments.map(t=>(
              <div key={t._id} style={s.card} className="glass-card" onClick={()=>{setSelectedTournament(t);setRegisterTeamId('')}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'10px'}}>
                  <div><h3 style={{fontSize:'1.1rem',fontWeight:800,color:'#1f2937'}}>{t.name}</h3><p style={{fontSize:'0.8rem',color:'#6b7280',marginTop:'2px'}}>by {t.organizer?.fullName||'Organizer'}</p></div>
                  <span className={`badge ${t.status==='open'?'badge-success':t.status==='ongoing'?'badge-warning':'badge-info'}`}>{t.status?.toUpperCase()}</span>
                </div>
                <div style={{display:'flex',flexWrap:'wrap',gap:'10px 18px',fontSize:'0.82rem',color:'#4b5563'}}>
                  <span>📅 {new Date(t.startDate).toLocaleDateString()}</span>
                  <span>👥 {t.teams?.length||0}/{t.maxTeams}</span>
                  <span>🏏 {t.format} ({t.oversPerInning||20} ov)</span>
                  {t.prize&&<span style={{fontWeight: 600, color: '#f59e0b'}}>💰 {t.prize}</span>}
                  {t.entryFee>0&&<span>🎫 ₹{t.entryFee}</span>}
                  {t.location&&<span>📍 {t.location}</span>}
                </div>
                {t.teams?.length>0&&(
                  <div style={{display:'flex',flexWrap:'wrap',gap:'6px',marginTop:'12px',paddingTop:'10px',borderTop:'1px solid #f3f4f6'}}>
                    {t.teams.map((tm,i)=><span key={i} style={{fontSize:'0.72rem',padding:'3px 10px',background:'#f3e8ff',color:'#7c3aed',borderRadius:'12px', border:'1px solid #e9d5ff'}}>{tm.teamName||tm.team?.name}</span>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {selectedTournament && (
          <div style={s.modalOverlay} onClick={()=>setSelectedTournament(null)}>
            <div style={s.modal} onClick={e=>e.stopPropagation()} className="glass-card fade-in">
              <h2 style={{marginBottom:'6px', color:'#1f2937', fontWeight: 800}}>{selectedTournament.name}</h2>
              <p style={{color:'#4b5563',fontSize:'0.88rem',marginBottom:'18px'}}>{selectedTournament.description||'No description'}</p>
              {selectedTournament.status==='open'&&myTeams.length>0&&(
                <div style={{borderTop:'1px solid #e2e8f0',paddingTop:'16px'}}>
                  <h4 style={{color:'#10b981',marginBottom:'10px'}}>Register Your Team</h4>
                  <select value={registerTeamId} onChange={e=>setRegisterTeamId(e.target.value)} className="input-field" style={{marginBottom:'14px'}}>
                    <option value="">Select a team...</option>
                    {myTeams.map(t=><option key={t._id} value={t._id}>{t.name}</option>)}
                  </select>
                  <button onClick={handleRegister} disabled={!registerTeamId} className="btn-primary" style={{width:'100%'}}>Register Team</button>
                </div>
              )}
              {myTeams.length===0&&<p style={{color:'#6b7280',fontSize:'0.9rem', padding: '10px 0'}}>Create a team first to register.</p>}
              <button onClick={()=>setSelectedTournament(null)} className="btn-secondary" style={{width:'100%',marginTop:'12px'}}>Close</button>
            </div>
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  )
}

const s = {
  page:{minHeight:'100vh',background:'#f5f7fa'},
  content:{paddingTop:'76px',paddingBottom:'76px',maxWidth:'780px',margin:'0 auto',padding:'76px 16px 76px'},
  title:{fontSize:'1.4rem',fontWeight:800,marginBottom:'16px',color:'#1f2937'},
  createForm:{padding:'20px',marginBottom:'16px', background: '#ffffff'},
  fi:{marginBottom:'10px'},
  fl:{fontSize:'0.8rem',fontWeight:600,color:'#4a5568',display:'block',marginBottom:'4px'},
  row:{display:'flex',gap:'12px',marginBottom:'10px'},
  list:{display:'flex',flexDirection:'column',gap:'14px'},
  card:{padding:'20px',cursor:'pointer', background: '#ffffff'},
  modalOverlay:{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',backdropFilter:'blur(4px)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:2000,padding:'16px'},
  modal:{width:'100%',maxWidth:'480px',padding:'30px',maxHeight:'85vh',overflowY:'auto', background: '#ffffff'},
}
