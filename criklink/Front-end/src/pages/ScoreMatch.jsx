import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { matchAPI } from '../services/api'

export default function ScoreMatch() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [match, setMatch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tossForm, setTossForm] = useState({ winner: '', decision: 'bat' })
  const [striker, setStriker] = useState('')
  const [nonStriker, setNonStriker] = useState('')
  const [bowler, setBowler] = useState('')
  const [scoring, setScoring] = useState(false)
  const [runoutModal, setRunoutModal] = useState(false)
  const [runoutData, setRunoutData] = useState({ batsman: '', runs: 0 })

  useEffect(() => { loadMatch() }, [id])
  useEffect(() => {
    if (match) {
      const inn = getCurrentInnings();
      if (inn && inn.batters) {
        const notOut = inn.batters.filter(b => !b.isOut).map(b => b.name);
        if (notOut.length >= 1 && !striker && !nonStriker) {
          setStriker(notOut[0] || '');
          setNonStriker(notOut[1] || '');
        }
      }
    }
  }, [match])
  const loadMatch = async () => {
    try { setLoading(true); const res=await matchAPI.getById(id); if(res.success) setMatch(res.match) }
    catch(e){console.error(e)} finally{setLoading(false)}
  }
  const handleToss = async () => {
    if(!tossForm.winner) return
    try { const res=await matchAPI.start(id, tossForm); if(res.success) setMatch(res.match) }
    catch(err){alert(err.message)}
  }
  const getCurrentInnings = () => { if(!match?.innings) return null; return match.innings.find(i=>!i.isCompleted)||match.innings[match.innings.length-1] }
  const getCurrentInningsIndex = () => { if(!match?.innings) return 0; const idx=match.innings.findIndex(i=>!i.isCompleted); return idx>=0?idx:match.innings.length-1 }

  const scoreDelivery = async (runs, extras=null, isWicket=false, wicketType='', outBatsman='') => {
    if(!striker||!nonStriker||!bowler||scoring) { alert('Please select a Striker, Non-Striker, and Bowler'); return }
    if(striker===nonStriker) { alert('Striker and Non-Striker cannot be the same player'); return }
    setScoring(true)
    try {
      const inn = getCurrentInnings()
      const isLegal = !extras || extras === 'bye' || extras === 'legbye'
      const delivery = { overNumber: Math.floor((inn?.totalBalls||0)/6)+1, ballNumber:((inn?.totalBalls||0)%6)+1, batsman:striker, bowler, runs:extras?0:runs, extras:extras?{type:extras,runs:runs||1}:{type:'none',runs:0}, isWicket, wicket:isWicket?{type:wicketType,playerOut:outBatsman||striker,fielder:''}:{type:'',playerOut:'',fielder:''}, isBoundary:runs===4&&!extras, isSix:runs===6&&!extras }
      const res=await matchAPI.addDelivery(id, getCurrentInningsIndex(), delivery)
      if(res.success){ 
        setMatch(res.match); 
        let nextStriker = striker;
        let nextNonStriker = nonStriker;
        if(isWicket) {
          if (wicketType === 'runout' && outBatsman === nonStriker) {
            nextNonStriker = '';
          } else {
            nextStriker = ''; 
          }
        } 
        if(runs % 2 !== 0) {
          const temp = nextStriker;
          nextStriker = nextNonStriker;
          nextNonStriker = temp;
        }
        const updInn = res.match.innings[getCurrentInningsIndex()];
        if(isLegal && updInn && updInn.totalBalls > 0 && updInn.totalBalls % 6 === 0) {
          if(!isWicket) {
            const temp = nextStriker;
            nextStriker = nextNonStriker;
            nextNonStriker = temp;
          }
          setBowler('');
        }
        setStriker(nextStriker);
        setNonStriker(nextNonStriker);
      }
    } catch(err){alert(err.message)} finally{setScoring(false)}
  }
  const handleEndInnings = async () => { if(!window.confirm('End this innings?')) return; try{const res=await matchAPI.endInnings(id,getCurrentInningsIndex()); if(res.success){setMatch(res.match);setStriker('');setNonStriker('');setBowler('')}} catch(err){alert(err.message)} }
  const handleEndMatch = async () => { if(!window.confirm('End this match?')) return; try{const res=await matchAPI.endMatch(id); if(res.success) setMatch(res.match)} catch(err){alert(err.message)} }

  if (loading) return <div style={s.page}><Navbar /><div style={s.content}><div className="loading-spinner" style={{margin:'80px auto'}}></div></div></div>
  if (!match) return <div style={s.page}><Navbar /><div style={s.content}><div className="empty-state"><p>Match not found</p></div></div></div>

  const innings = getCurrentInnings()
  const inningsIdx = getCurrentInningsIndex()
  const isFirstInnings = inningsIdx===0
  const target = !isFirstInnings && match.innings[0] ? match.innings[0].totalRuns+1 : null

  // Pre-toss
  if (match.status==='upcoming') {
    return (
      <div style={s.page}><Navbar />
        <div style={s.content}>
          <div style={s.tossCard} className="glass-card fade-in">
            <h2 style={{textAlign:'center',marginBottom:'16px', color:'#1f2937', fontWeight: 800}}>🪙 Toss</h2>
            <p style={{textAlign:'center',color:'#4b5563',marginBottom:'16px', fontWeight: 600}}>{match.team1.name} <span style={{color:'#9ca3af', fontWeight: 500}}>vs</span> {match.team2.name}</p>
            <label style={s.fl}>Toss Winner</label>
            <select value={tossForm.winner} onChange={e=>setTossForm(p=>({...p,winner:e.target.value}))} className="input-field" style={{marginBottom:'10px'}}>
              <option value="">Select...</option>
              <option value={match.team1.name}>{match.team1.name}</option>
              <option value={match.team2.name}>{match.team2.name}</option>
            </select>
            <label style={s.fl}>Elected to</label>
            <div style={{display:'flex',gap:'10px',marginBottom:'18px'}}>
              <button type="button" onClick={()=>setTossForm(p=>({...p,decision:'bat'}))} style={{...s.tossBtn,...(tossForm.decision==='bat'?s.tossBtnActive:{})}}>🏏 Bat</button>
              <button type="button" onClick={()=>setTossForm(p=>({...p,decision:'bowl'}))} style={{...s.tossBtn,...(tossForm.decision==='bowl'?s.tossBtnActive:{})}}>🏐 Bowl</button>
            </div>
            <button onClick={handleToss} disabled={!tossForm.winner} className="btn-primary" style={{width:'100%',padding:'14px', fontSize: '1.05rem'}}>Start Match</button>
          </div>
        </div>
      </div>
    )
  }

  // Completed
  if (match.status==='completed') {
    return (
      <div style={s.page}><Navbar />
        <div style={s.content}>
          <div className="glass-card fade-in" style={{padding:'28px', background: '#ffffff'}}>
            <h2 style={{textAlign:'center',marginBottom:'8px', color:'#1f2937', fontWeight: 800}}>Match Completed</h2>
            {match.result&&<div style={s.resultBanner}>{match.result}</div>}
            {match.innings?.map((inn,i)=>(
              <div key={i} style={{marginBottom:'24px',paddingBottom:'20px',borderBottom:'2px dashed #e2e8f0'}}>
                <h4 style={{color:i===0?'#10b981':'#6366f1', fontSize: '1.1rem', marginBottom: '4px'}}>{inn.battingTeam}</h4>
                <div style={{fontSize:'2rem',fontWeight:900, color:'#1f2937'}}>{inn.totalRuns}/{inn.totalWickets} <span style={{fontSize:'0.9rem',color:'#6b7280', fontWeight: 600}}>({Math.floor(inn.totalBalls/6)}.{inn.totalBalls%6} ov)</span></div>
                {inn.batters?.length>0&&(
                  <table style={s.table}><thead><tr><th style={s.th}>Batter</th><th style={s.th}>R</th><th style={s.th}>B</th><th style={s.th}>4s</th><th style={s.th}>6s</th><th style={s.th}>SR</th></tr></thead>
                    <tbody>{inn.batters.map((b,j)=><tr key={j}><td style={s.td}><span style={{fontWeight:600}}>{b.name}</span>{b.isOut?` (${b.dismissal||'out'})`:' *'}</td><td style={s.tdN}>{b.runs}</td><td style={s.tdN}>{b.balls}</td><td style={s.tdN}>{b.fours}</td><td style={s.tdN}>{b.sixes}</td><td style={s.tdN}>{b.strikeRate}</td></tr>)}</tbody>
                  </table>
                )}
                {inn.bowlers?.length>0&&(
                  <table style={s.table}><thead><tr><th style={s.th}>Bowler</th><th style={s.th}>O</th><th style={s.th}>R</th><th style={s.th}>W</th><th style={s.th}>Econ</th></tr></thead>
                    <tbody>{inn.bowlers.map((b,j)=><tr key={j}><td style={s.td}><span style={{fontWeight:600}}>{b.name}</span></td><td style={s.tdN}>{Math.floor(b.balls/6)}.{b.balls%6}</td><td style={s.tdN}>{b.runs}</td><td style={s.tdN}>{b.wickets}</td><td style={s.tdN}>{b.economy}</td></tr>)}</tbody>
                  </table>
                )}
              </div>
            ))}
            <button onClick={()=>navigate('/matches')} className="btn-secondary" style={{width:'100%', padding: '12px'}}>Back to Matches</button>
          </div>
        </div>
      </div>
    )
  }

  // Live Scoring
  return (
    <div style={s.page}><Navbar />
      <div style={s.content}>
        <div className="glass-card" style={{padding:'20px',marginBottom:'16px',textAlign:'center', background: '#ffffff'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'10px'}}>
            <span style={{color:'#ef4444',fontWeight:800,display:'flex',alignItems:'center',gap:'6px'}}><span style={s.liveDot}></span>LIVE</span>
            <span style={{color:'#6b7280',fontSize:'0.85rem', fontWeight: 600}}>Innings {inningsIdx+1}</span>
          </div>
          <h3 style={{fontSize:'1.1rem',fontWeight:800,marginBottom:'4px', color:'#1f2937'}}>{innings?.battingTeam}</h3>
          <div style={{fontSize:'2.8rem',fontWeight:900,color:'#10b981', lineHeight: '1'}}>{innings?.totalRuns||0}<span style={{fontSize: '1.8rem', color: '#6b7280'}}>/</span><span style={{color:'#ef4444'}}>{innings?.totalWickets||0}</span></div>
          <div style={{fontSize:'0.9rem',color:'#4b5563', marginTop: '6px', fontWeight: 600}}>Overs: {Math.floor((innings?.totalBalls||0)/6)}.{(innings?.totalBalls||0)%6} / {match.oversPerInning}</div>
          <div style={{fontSize:'0.85rem',color:'#6b7280'}}>CRR: {innings?.runRate||0}</div>
          {target&&<div style={{fontSize:'0.9rem',color:'#f59e0b',fontWeight:700,marginTop:'8px', padding: '6px', background: '#fffbeb', borderRadius: '8px', border: '1px solid #fde68a', display: 'inline-block'}}>Target: {target} | Need {Math.max(0,target-(innings?.totalRuns||0))} more</div>}
        </div>

        <div style={{display:'flex',gap:'10px',marginBottom:'16px',flexWrap:'wrap'}}>
          <div style={{flex:1, minWidth:'130px'}}>
            <label style={s.fl}>🏏 Striker</label>
            <select value={striker} disabled={!!innings?.batters?.find(b=>b.name===striker)} onChange={e=>setStriker(e.target.value)} className="input-field">
              <option value="">Select...</option>
              {(innings?.battingTeam===match.team1.name?match.team1.players:match.team2.players)?.filter(p=>p!==nonStriker && !innings.batters?.find(b=>b.name===p && b.isOut))?.map(p=><option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div style={{flex:1, minWidth:'130px'}}>
            <label style={s.fl}>🏃 Non-Striker</label>
            <select value={nonStriker} disabled={!!innings?.batters?.find(b=>b.name===nonStriker)} onChange={e=>setNonStriker(e.target.value)} className="input-field">
              <option value="">Select...</option>
              {(innings?.battingTeam===match.team1.name?match.team1.players:match.team2.players)?.filter(p=>p!==striker && !innings.batters?.find(b=>b.name===p && b.isOut))?.map(p=><option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div style={{flex:1, minWidth:'130px'}}>
            <label style={s.fl}>🏐 Bowler</label>
            <select value={bowler} onChange={e=>setBowler(e.target.value)} className="input-field">
              <option value="">Select...</option>
              {(innings?.bowlingTeam===match.team1.name?match.team1.players:match.team2.players)?.map(p=><option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        <div style={s.scoringSection} className="glass-card">
          <h4 style={{color:'#6b7280',marginBottom:'10px',fontSize:'0.85rem', fontWeight: 700}}>RUNS</h4>
          <div style={s.runGrid}>
            {[0,1,2,3,4,6].map(r=>(
              <button key={r} onClick={()=>scoreDelivery(r)} disabled={scoring||!striker||!nonStriker||!bowler}
                style={{...s.runBtn,...(r===4?{background:'#eff6ff',color:'#3b82f6',borderColor:'#bfdbfe'}:r===6?{background:'#ecfdf5',color:'#10b981',borderColor:'#a7f3d0'}:{})}}>
                {r}
              </button>
            ))}
          </div>
          <h4 style={{color:'#6b7280',margin:'18px 0 10px',fontSize:'0.85rem', fontWeight: 700}}>EXTRAS</h4>
          <div style={s.extrasGrid}>
            <button onClick={()=>scoreDelivery(1,'wide')} disabled={scoring||!striker||!nonStriker||!bowler} style={s.extraBtn}>Wide</button>
            <button onClick={()=>scoreDelivery(1,'noball')} disabled={scoring||!striker||!nonStriker||!bowler} style={s.extraBtn}>No Ball</button>
            <button onClick={()=>scoreDelivery(1,'bye')} disabled={scoring||!striker||!nonStriker||!bowler} style={s.extraBtn}>Bye</button>
            <button onClick={()=>scoreDelivery(1,'legbye')} disabled={scoring||!striker||!nonStriker||!bowler} style={s.extraBtn}>Leg Bye</button>
          </div>
          <h4 style={{color:'#6b7280',margin:'18px 0 10px',fontSize:'0.85rem', fontWeight: 700}}>WICKET</h4>
          <div style={s.extrasGrid}>
            {['bowled','caught','lbw','stumped','hitwicket'].map(w=>(
              <button key={w} onClick={()=>scoreDelivery(0,null,true,w)} disabled={scoring||!striker||!nonStriker||!bowler} style={s.wicketBtn}>
                {w.charAt(0).toUpperCase()+w.slice(1)}
              </button>
            ))}
            <button onClick={()=>{ setRunoutData({batsman:striker, runs:0}); setRunoutModal(true); }} disabled={scoring||!striker||!nonStriker||!bowler} style={s.wicketBtn}>Runout</button>
          </div>
          <div style={{display:'flex',gap:'12px',marginTop:'20px'}}>
            <button onClick={handleEndInnings} className="btn-danger" style={{flex:1, padding: '12px'}}>End Innings</button>
            <button onClick={handleEndMatch} className="btn-secondary" style={{flex:1, padding: '12px'}}>End Match</button>
          </div>
        </div>

        {innings?.batters?.length>0&&(
          <div className="glass-card" style={{padding:'16px',marginBottom:'12px', background: '#ffffff'}}>
            <h4 style={{color:'#10b981',marginBottom:'8px',fontSize:'0.9rem', fontWeight: 800}}>Batting</h4>
            {innings.batters.map((b,i)=>(
              <div key={i} style={{display:'flex',alignItems:'center',gap:'8px',padding:'6px 0',borderBottom:'1px solid #f3f4f6'}}>
                <span style={{flex:1,fontSize:'0.85rem', color:'#374151', fontWeight: 600}}>{b.name}{b.isOut? <span style={{color: '#ef4444', fontSize: '0.75rem', marginLeft: '4px'}}>Out</span> : b.name===striker ? <span style={{color: '#10b981', marginLeft:'4px'}}>🏏 Striker</span> : b.name===nonStriker ? <span style={{color: '#3b82f6', marginLeft:'4px'}}>*</span> : ''}</span>
                <span style={{fontWeight:800,width:'32px',textAlign:'right', color:'#1f2937'}}>{b.runs}</span>
                <span style={{color:'#6b7280',width:'32px',textAlign:'right',fontSize:'0.8rem'}}>({b.balls})</span>
              </div>
            ))}
          </div>
        )}
        {innings?.bowlers?.length>0&&(
          <div className="glass-card" style={{padding:'16px',marginBottom:'12px', background: '#ffffff'}}>
            <h4 style={{color:'#6366f1',marginBottom:'8px',fontSize:'0.9rem', fontWeight: 800}}>Bowling</h4>
            {innings.bowlers.map((b,i)=>(
              <div key={i} style={{display:'flex',alignItems:'center',gap:'8px',padding:'6px 0',borderBottom:'1px solid #f3f4f6'}}>
                <span style={{flex:1,fontSize:'0.85rem', color:'#374151', fontWeight: 600}}>{b.name}</span>
                <span style={{color:'#4a5568',fontSize:'0.8rem', fontWeight: 600}}>{Math.floor(b.balls/6)}.{b.balls%6}-{b.runs}-{b.wickets}</span>
              </div>
            ))}
          </div>
        )}

        {runoutModal && (
          <div style={{position:'fixed',top:0,left:0,right:0,bottom:0,background:'rgba(0,0,0,0.5)',display:'flex',justifyContent:'center',alignItems:'center',zIndex:100}}>
            <div className="glass-card" style={{padding:'20px', width:'90%', maxWidth:'400px', background:'#fff', zIndex:101}}>
              <h3 style={{marginBottom:'16px', color:'#111827', fontWeight: 800}}>Run Out Details</h3>
              <label style={s.fl}>Which Batsman is Out?</label>
              <select value={runoutData.batsman} onChange={e=>setRunoutData(p=>({...p, batsman:e.target.value}))} className="input-field" style={{marginBottom:'12px'}}>
                <option value={striker}>{striker} (Striker)</option>
                <option value={nonStriker}>{nonStriker} (Non-Striker)</option>
              </select>
              <label style={s.fl}>Completed Runs (Before Wicket)</label>
              <input type="number" min="0" value={runoutData.runs} onChange={e=>setRunoutData(p=>({...p, runs:Number(e.target.value)}))} className="input-field" style={{marginBottom:'20px'}} />
              <div style={{display:'flex', gap:'10px'}}>
                <button onClick={()=>setRunoutModal(false)} className="btn-secondary" style={{flex:1, padding:'10px'}}>Cancel</button>
                <button onClick={()=>{
                  setRunoutModal(false);
                  scoreDelivery(runoutData.runs, null, true, 'runout', runoutData.batsman);
                }} className="btn-danger" style={{flex:1, padding:'10px'}}>Submit Runout</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const s = {
  page:{minHeight:'100vh',background:'#f5f7fa'},
  content:{paddingTop:'76px',paddingBottom:'20px',maxWidth:'580px',margin:'0 auto',padding:'76px 16px 20px'},
  tossCard:{padding:'30px',maxWidth:'400px',margin:'40px auto', background: '#ffffff'},
  fl:{fontSize:'0.8rem',fontWeight:600,color:'#4a5568',display:'block',marginBottom:'4px'},
  tossBtn:{flex:1,padding:'12px',borderRadius:'8px',background:'#f1f5f9',color:'#64748b',fontWeight:700,border:'1px solid #e2e8f0',cursor:'pointer',fontSize:'0.9rem'},
  tossBtnActive:{background:'#ecfdf5',color:'#10b981',borderColor:'#a7f3d0', boxShadow: '0 2px 4px rgba(16,185,129,0.1)'},
  liveDot:{width:'10px',height:'10px',background:'#ef4444',borderRadius:'50%',display:'inline-block',animation:'pulse 1.5s infinite'},
  scoringSection:{padding:'20px',marginBottom:'16px', background: '#ffffff'},
  runGrid:{display:'grid',gridTemplateColumns:'repeat(6, 1fr)',gap:'8px'},
  runBtn:{padding:'16px 0',borderRadius:'10px',background:'#f1f5f9',color:'#1e293b',fontWeight:900,fontSize:'1.3rem',border:'1px solid #e2e8f0',cursor:'pointer'},
  extrasGrid:{display:'grid',gridTemplateColumns:'repeat(3, 1fr)',gap:'8px'},
  extraBtn:{padding:'10px',borderRadius:'8px',background:'#fffbeb',color:'#d97706',fontWeight:700,fontSize:'0.8rem',border:'1px solid #fde68a',cursor:'pointer'},
  wicketBtn:{padding:'10px',borderRadius:'8px',background:'#fef2f2',color:'#dc2626',fontWeight:700,fontSize:'0.8rem',border:'1px solid #fecaca',cursor:'pointer'},
  resultBanner:{textAlign:'center',fontSize:'1rem',fontWeight:800,color:'#10b981',padding:'12px',background:'#ecfdf5',borderRadius:'10px',border:'1px solid #d1fae5',marginBottom:'20px'},
  table:{width:'100%',borderCollapse:'collapse',marginTop:'8px',fontSize:'0.8rem'},
  th:{textAlign:'left',padding:'8px 4px',color:'#64748b',fontWeight:700,borderBottom:'1px solid #e2e8f0'},
  td:{padding:'8px 4px',color:'#334155',borderBottom:'1px solid #f1f5f9'},
  tdN:{padding:'8px 4px',color:'#0f172a',textAlign:'center',fontWeight:700,borderBottom:'1px solid #f1f5f9'},
}
