import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { useAuth } from '../context/AuthContext'
import { matchAPI, teamAPI } from '../services/api'

export default function Matches() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [activeFilter, setActiveFilter] = useState('all')
  const [teams, setTeams] = useState([])
  const [form, setForm] = useState({ team1Id:'', team1Name:'', team2Id:'', team2Name:'', venue:'', date:'', oversPerInning:'20', team1Players:[], team2Players:[] })

  useEffect(() => { 
    loadData()
    teamAPI.getAll().then(r => r.success && setTeams(r.teams || [])).catch(console.error)
  }, [])

  const loadData = async () => {
    try { setLoading(true); const r=await matchAPI.getAll(); if(r.success) setMatches(r.matches||[]) }
    catch(e){console.error(e)} finally{setLoading(false)}
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.team1Id || !form.team2Id) return alert('Please select both teams')
    if (form.team1Id === form.team2Id) return alert('Teams must be different')
    if (form.team1Players.length < 5 || form.team2Players.length < 5) return alert('Please select at least 5 players for each team')

    try {
      const res=await matchAPI.create({ team1:{name:form.team1Name, players:form.team1Players}, team2:{name:form.team2Name, players:form.team2Players}, venue:form.venue, date:form.date, oversPerInning:Number(form.oversPerInning), userId:user?.id||localStorage.getItem('userId') })
      if(res.success){setShowCreate(false);loadData()}
    } catch(err){alert(err.message)}
  }

  const handleTeamChange = (e, teamNum) => {
    const selectedId = e.target.value;
    const selectedTeam = teams.find(t => t._id === selectedId);
    if (teamNum === 1) {
      setForm(p => ({...p, team1Id: selectedId, team1Name: selectedTeam?.name || '', team1Players: []}));
    } else {
      setForm(p => ({...p, team2Id: selectedId, team2Name: selectedTeam?.name || '', team2Players: []}));
    }
  }

  const togglePlayer = (playerName, teamNum) => {
    if (teamNum === 1) {
      setForm(p => ({...p, team1Players: p.team1Players.includes(playerName) ? p.team1Players.filter(n => n !== playerName) : [...p.team1Players, playerName]}));
    } else {
      setForm(p => ({...p, team2Players: p.team2Players.includes(playerName) ? p.team2Players.filter(n => n !== playerName) : [...p.team2Players, playerName]}));
    }
  }

  const getTeamPlayers = (teamId) => {
    const team = teams.find(t => t._id === teamId);
    return team ? team.players || [] : [];
  }
  
  const filtered = activeFilter==='all' ? matches : matches.filter(m=>m.status===activeFilter)
  const getStatusBadge = (status) => status==='live'?'badge-danger':status==='completed'?'badge-success':'badge-info'

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.content}>
        <h1 style={s.title}>🏏 Matches</h1>
        <button onClick={()=>setShowCreate(!showCreate)} className="btn-primary" style={{marginBottom:'14px',width:'100%'}}>{showCreate?'Cancel':'+ Create Match'}</button>
        {showCreate && (
          <form onSubmit={handleCreate} style={s.createForm} className="glass-card fade-in">
            <h3 style={{marginBottom:'12px',color:'#10b981'}}>🏏 New Match</h3>
            <div style={s.row}>
              <div style={{flex:1}}>
                <label style={s.fl}>Team 1</label>
                <select value={form.team1Id} onChange={(e) => handleTeamChange(e, 1)} className="input-field" required>
                  <option value="">Select Team 1</option>
                  {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                </select>
              </div>
              <div style={{flex:1}}>
                <label style={s.fl}>Team 2</label>
                <select value={form.team2Id} onChange={(e) => handleTeamChange(e, 2)} className="input-field" required>
                  <option value="">Select Team 2</option>
                  {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                </select>
              </div>
            </div>
            
            {form.team1Id && (
              <div style={{marginBottom: '10px'}}>
                <label style={s.fl}>Team 1 Playing Squad (Min 5 Players)</label>
                <div style={{display:'flex', gap:'6px', flexWrap:'wrap', padding:'8px', background:'#f8fafc', borderRadius:'8px', border:'1px solid #e2e8f0'}}>
                  {getTeamPlayers(form.team1Id).map(p => (
                    <div key={p.name} onClick={() => togglePlayer(p.name, 1)} style={{padding:'4px 10px', borderRadius:'14px', fontSize:'0.75rem', fontWeight:600, cursor:'pointer', border: form.team1Players.includes(p.name) ? '1px solid #10b981' : '1px solid #cbd5e1', background: form.team1Players.includes(p.name) ? '#ecfdf5' : '#ffffff', color: form.team1Players.includes(p.name) ? '#10b981' : '#475569'}}>
                      {p.name} {form.team1Players.includes(p.name) && '✓'}
                    </div>
                  ))}
                  {getTeamPlayers(form.team1Id).length === 0 && <span style={{fontSize:'0.8rem', color:'#9ca3af'}}>No players in this team</span>}
                </div>
              </div>
            )}

            {form.team2Id && (
              <div style={{marginBottom: '10px'}}>
                <label style={s.fl}>Team 2 Playing Squad (Min 5 Players)</label>
                <div style={{display:'flex', gap:'6px', flexWrap:'wrap', padding:'8px', background:'#f8fafc', borderRadius:'8px', border:'1px solid #e2e8f0'}}>
                  {getTeamPlayers(form.team2Id).map(p => (
                    <div key={p.name} onClick={() => togglePlayer(p.name, 2)} style={{padding:'4px 10px', borderRadius:'14px', fontSize:'0.75rem', fontWeight:600, cursor:'pointer', borderWidth: '1px', borderStyle: 'solid', borderColor: form.team2Players.includes(p.name) ? '#10b981' : '#cbd5e1', background: form.team2Players.includes(p.name) ? '#ecfdf5' : '#ffffff', color: form.team2Players.includes(p.name) ? '#10b981' : '#475569'}}>
                      {p.name} {form.team2Players.includes(p.name) && '✓'}
                    </div>
                  ))}
                  {getTeamPlayers(form.team2Id).length === 0 && <span style={{fontSize:'0.8rem', color:'#9ca3af'}}>No players in this team</span>}
                </div>
              </div>
            )}

            <div style={s.row}>
              <div style={{flex:1}}><label style={s.fl}>Venue</label><input placeholder="Venue" value={form.venue} onChange={e=>setForm(p=>({...p,venue:e.target.value}))} className="input-field" /></div>
              <div style={{flex:1}}><label style={s.fl}>Date</label><input type="date" value={form.date} min={(()=>{const d=new Date(); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().split('T')[0];})()} onChange={e=>setForm(p=>({...p,date:e.target.value}))} className="input-field" required /></div>
            </div>
            <div style={s.row}>
              <div style={{flex:1}}><label style={s.fl}>Overs (1-120)</label><input type="number" min="1" max="120" value={form.oversPerInning} onChange={e=>setForm(p=>({...p,oversPerInning:e.target.value}))} className="input-field" required /></div>
            </div>
            <button type="submit" className="btn-primary" style={{width:'100%',marginTop:'4px'}}>Create Match</button>
          </form>
        )}
        <div style={s.filterTabs}>
          {['all','live','upcoming','completed'].map(f=>(
            <button key={f} onClick={()=>setActiveFilter(f)} style={{...s.filterTab,...(activeFilter===f?s.filterTabActive:{})}}>
              {f==='live'&&<span style={s.liveDotSmall}></span>}{f.charAt(0).toUpperCase()+f.slice(1)}
            </button>
          ))}
        </div>
        {loading ? <div className="loading-spinner" style={{margin:'50px auto'}}></div> : (
          <div style={s.list}>
            {filtered.length===0 ? <div className="empty-state"><p>No matches found.</p></div> : filtered.map(m=>(
              <div key={m._id} style={s.matchCard} className="glass-card" onClick={()=>navigate(`/matches/${m._id}`)}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'12px'}}>
                  <span style={{fontSize:'0.8rem',color:'#6b7280', fontWeight: 600}}>{m.matchFormat} • {m.oversPerInning} overs</span>
                  <span className={`badge ${getStatusBadge(m.status)}`}>{m.status==='live'?'🔴 LIVE':m.status.toUpperCase()}</span>
                </div>
                <div style={s.matchTeams}>
                  <div style={s.matchTeam}>
                    <div style={{...s.teamLogo, background:'#10b981'}}>{(m.team1?.name||'?').charAt(0).toUpperCase()}</div>
                    <span style={{fontWeight:800,fontSize:'0.95rem', color:'#1f2937'}}>{m.team1?.name}</span>
                    {m.innings?.[0]&&m.innings[0].battingTeam===m.team1?.name&&<span style={s.scoreText}>{m.innings[0].totalRuns}/{m.innings[0].totalWickets}</span>}
                    {m.innings?.[1]&&m.innings[1].battingTeam===m.team1?.name&&<span style={s.scoreText}>{m.innings[1].totalRuns}/{m.innings[1].totalWickets}</span>}
                  </div>
                  <span style={{color:'#9ca3af',fontWeight:800,fontSize:'0.85rem'}}>VS</span>
                  <div style={s.matchTeam}>
                    <div style={{...s.teamLogo, background:'#6366f1'}}>{(m.team2?.name||'?').charAt(0).toUpperCase()}</div>
                    <span style={{fontWeight:800,fontSize:'0.95rem', color:'#1f2937'}}>{m.team2?.name}</span>
                    {m.innings?.[0]&&m.innings[0].battingTeam===m.team2?.name&&<span style={s.scoreText}>{m.innings[0].totalRuns}/{m.innings[0].totalWickets}</span>}
                    {m.innings?.[1]&&m.innings[1].battingTeam===m.team2?.name&&<span style={s.scoreText}>{m.innings[1].totalRuns}/{m.innings[1].totalWickets}</span>}
                  </div>
                </div>
                {m.result&&<div style={s.result}>{m.result}</div>}
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.82rem',color:'#6b7280', marginTop:'10px'}}>
                  <span>📍 {m.venue||'TBD'}</span><span>📅 {new Date(m.date).toLocaleDateString()}</span>
                </div>
                {m.status==='upcoming'&&<button className="btn-primary" style={{width:'100%',marginTop:'14px',padding:'8px'}} onClick={e=>{e.stopPropagation();navigate(`/score/${m._id}`)}}>Start Scoring</button>}
                {m.status==='live'&&<button className="btn-danger" style={{width:'100%',marginTop:'14px',padding:'8px'}} onClick={e=>{e.stopPropagation();navigate(`/score/${m._id}`)}}>Continue Scoring</button>}
              </div>
            ))}
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  )
}

const s = {
  page:{minHeight:'100vh',background:'#f5f7fa'},
  content:{paddingTop:'76px',paddingBottom:'76px',maxWidth:'680px',margin:'0 auto',padding:'76px 16px 76px'},
  title:{fontSize:'1.4rem',fontWeight:800,marginBottom:'16px',color:'#1f2937'},
  createForm:{padding:'20px',marginBottom:'16px', background: '#ffffff'},
  fi:{marginBottom:'10px'},
  fl:{fontSize:'0.8rem',fontWeight:600,color:'#4a5568',display:'block',marginBottom:'4px'},
  row:{display:'flex',gap:'10px',marginBottom:'10px'},
  filterTabs:{display:'flex',gap:'8px',marginBottom:'16px',overflowX:'auto', padding:'4px 0'},
  filterTab:{padding:'6px 16px',borderRadius:'20px',background:'#ffffff',color:'#6b7280',fontWeight:600,fontSize:'0.8rem',border:'1px solid #e2e8f0',cursor:'pointer',whiteSpace:'nowrap',display:'flex',alignItems:'center',gap:'6px'},
  filterTabActive:{background:'#ecfdf5',color:'#10b981',borderColor:'#a7f3d0'},
  liveDotSmall:{width:'6px',height:'6px',background:'#ef4444',borderRadius:'50%',display:'inline-block',animation:'pulse 1.5s infinite'},
  list:{display:'flex',flexDirection:'column',gap:'14px'},
  matchCard:{padding:'20px',cursor:'pointer', background: '#ffffff'},
  matchTeams:{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'10px',marginBottom:'12px'},
  matchTeam:{display:'flex',alignItems:'center',gap:'10px',flex:1},
  teamLogo:{width:'40px',height:'40px',borderRadius:'12px',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.1rem',fontWeight:800,color:'white'},
  scoreText:{fontSize:'1.2rem',fontWeight:800,color:'#10b981',marginLeft:'auto'},
  result:{textAlign:'center',fontSize:'0.85rem',fontWeight:700,color:'#10b981',padding:'8px',background:'#ecfdf5',borderRadius:'8px',border:'1px solid #d1fae5',marginTop:'8px'},
}
