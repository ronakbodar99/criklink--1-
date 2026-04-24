import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { useAuth } from '../context/AuthContext'
import { postAPI, groundAPI, tournamentAPI, matchAPI } from '../services/api'
import { usePosts } from '../context/PostContext'

export default function Home() {
  const { user, isAuthenticated } = useAuth()
  const { posts, loading: postsLoading, handleLike, handleDelete, addPost } = usePosts()
  const [postMessage, setPostMessage] = useState('')
  const [activeTab, setActiveTab] = useState('feed')
  const [posting, setPosting] = useState(false)
  const [availabilityStatus, setAvailabilityStatus] = useState('available')
  const [grounds, setGrounds] = useState([])
  const [tournaments, setTournaments] = useState([])
  const [liveMatches, setLiveMatches] = useState([])
  const [nearbyPlayers, setNearbyPlayers] = useState([])
  const [nearbyLoading, setNearbyLoading] = useState(false)
  const [locationError, setLocationError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated && !localStorage.getItem('isLoggedIn')) navigate('/login')
  }, [isAuthenticated, navigate])

  const userName = user?.fullName || user?.username || localStorage.getItem('userName') || 'User'
  const userType = user?.userType || localStorage.getItem('userType') || 'player'
  const userId = user?.id || localStorage.getItem('userId')

  const fetchNearbyPlayers = () => {
    if (!userId) return;
    setNearbyLoading(true);
    setLocationError(null);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const { userAPI } = await import('../services/api');
            // Save MY location to DB first so the geospatial query works
            await userAPI.updateLocation({ userId, latitude, longitude });
            // Now fetch players near me
            const res = await userAPI.getNearbyPlayers(userId, latitude, longitude);
            if (res.success) setNearbyPlayers(res.players || []);
          } catch (err) {
            setLocationError('Failed to fetch nearby players.');
          } finally {
            setNearbyLoading(false);
          }
        },
        (error) => {
          setLocationError('Please allow location access to see players nearby.');
          setNearbyLoading(false);
        }
      );
    } else {
      setLocationError('Geolocation is not supported by your browser.');
      setNearbyLoading(false);
    }
  };

  useEffect(() => {
    groundAPI.getAll().then(r => r.success && setGrounds(r.grounds || [])).catch(() => {})
    tournamentAPI.getAll().then(r => r.success && setTournaments(r.tournaments || [])).catch(() => {})
    matchAPI.getAll({ status: 'live' }).then(r => r.success && setLiveMatches(r.matches || [])).catch(() => {})
    
    // Fetch nearby players automatically initially
    fetchNearbyPlayers();
  }, [userId])

  const handlePost = async () => {
    if (!postMessage.trim() || posting) return
    try {
      setPosting(true)
      const res = await postAPI.createPost({ message: postMessage, availabilityStatus, authorName: userName, userType, userId, distance: 'You' })
      if (res.success && res.post) { addPost(res.post); setPostMessage(''); setAvailabilityStatus('available') }
    } catch (err) { alert(err.message) }
    finally { setPosting(false) }
  }

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.content}>
        {/* Live Matches Banner */}
        {liveMatches.length > 0 && (
          <div style={s.liveBanner} className="glass-card">
            <div style={s.liveHeader}>
              <span style={s.liveDot}></span> Live Matches
            </div>
            <div style={s.liveScroll}>
              {liveMatches.map(m => (
                <div key={m._id} style={s.liveCard} onClick={() => navigate(`/matches/${m._id}`)}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#1f2937' }}>{m.team1?.name} vs {m.team2?.name}</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#10b981', marginTop: '4px' }}>
                    {m.innings?.[m.innings.length-1]?.totalRuns}/{m.innings?.[m.innings.length-1]?.totalWickets}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Post Creation */}
        <div style={s.postBox} className="glass-card">
          <div style={s.postHeader}>
            <div style={s.avatar}>{userName.charAt(0).toUpperCase()}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1f2937' }}>{userName}</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{userType === 'groundOwner' ? '🏟️ Ground Owner' : '🏏 Player'}</div>
            </div>
          </div>
          <textarea value={postMessage} onChange={e => setPostMessage(e.target.value)} placeholder="Share your availability or updates..." maxLength={500} style={s.textarea} rows="3" />
          <div style={s.postFooter}>
            <select value={availabilityStatus} onChange={e => setAvailabilityStatus(e.target.value)} style={s.statusSelect} className="input-field">
              <option value="available">✅ Available</option>
              <option value="looking">🔍 Looking for Players</option>
              <option value="practice">🏏 Practice</option>
              <option value="busy">⏸ Busy</option>
            </select>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{postMessage.length}/500</span>
              <button onClick={handlePost} disabled={!postMessage.trim() || posting} className="btn-primary" style={{ padding: '8px 20px', fontSize: '0.85rem' }}>
                {posting ? '...' : 'Post'}
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={s.tabs} className="glass-card">
          {['feed', 'nearby', 'grounds', 'tournaments'].map(t => (
            <button key={t} onClick={() => setActiveTab(t)} style={{...s.tab, ...(activeTab === t ? s.tabActive : {})}}>
              {t === 'feed' ? '📢 Feed' : t === 'nearby' ? '📍 Nearby' : t === 'grounds' ? '🏟️ Grounds' : '🏆 Tournaments'}
            </button>
          ))}
        </div>

        {/* Feed Tab */}
        {activeTab === 'feed' && (
          <div style={s.list}>
            {postsLoading ? <div className="loading-spinner" style={{margin:'40px auto'}}></div> : posts.length === 0 ? (
              <div className="empty-state"><p>No posts yet. Be the first to share!</p></div>
            ) : posts.map(post => (
              <div key={post.id} style={s.feedCard} className="glass-card">
                <div style={s.feedHeader}>
                  <div style={{...s.avatar, width:'36px', height:'36px', fontSize:'0.8rem'}}>{(post.playerName||'U').charAt(0).toUpperCase()}</div>
                  <div style={{flex:1}}>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1f2937', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      {post.playerName}
                      {post.availabilityStatus && <span style={{...statusColors[post.availabilityStatus], padding:'2px 8px', borderRadius:'12px', fontSize:'0.68rem', fontWeight:600}}>{statusLabels[post.availabilityStatus]}</span>}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{post.time} {post.distance && `• ${post.distance}`}</div>
                  </div>
                </div>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.5, color: '#374151', marginBottom: '10px' }}>{post.message}</p>
                <div style={{ display: 'flex', gap: '12px', borderTop: '1px solid #f3f4f6', paddingTop: '10px' }}>
                  <button onClick={() => handleLike(post.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', color: post.isLiked ? '#ef4444' : '#6b7280', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {post.isLiked ? '❤️' : '🤍'} {post.likes || 0}
                  </button>
                  {(post.authorId === userId || post.playerName === userName) && (
                    <button onClick={() => handleDelete(post.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', color: '#9ca3af', marginLeft: 'auto' }}>
                      🗑️
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Grounds Tab */}
        {activeTab === 'grounds' && (
          <div style={s.grid}>
            {grounds.length === 0 ? <div className="empty-state"><p>No grounds registered yet.</p></div> : grounds.map(g => (
              <div key={g._id} style={{ padding: '18px', cursor: 'pointer', background: '#fff' }} className="glass-card" onClick={() => navigate(`/grounds/${g._id}`)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#1f2937' }}>{g.name}</h3>
                  <span style={{ fontSize: '0.82rem', color: '#fbbf24', fontWeight: 600 }}>⭐ {g.rating || 'New'}</span>
                </div>
                <div style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '4px' }}>📍 {g.location}</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#10b981' }}>₹{g.pricePerHour}/hr</div>
                <button className="btn-primary" style={{ width: '100%', padding: '8px', marginTop: '10px', fontSize: '0.82rem' }} onClick={(e) => { e.stopPropagation(); navigate(`/grounds/${g._id}`) }}>
                  Book Now
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Nearby Tab */}
        {activeTab === 'nearby' && (
          <div style={s.list}>
            {locationError && (
              <div className="empty-state" style={{ color: '#ef4444' }}>
                <p>{locationError}</p>
                <button onClick={fetchNearbyPlayers} className="btn-primary" style={{ marginTop: '10px' }}>Try Again</button>
              </div>
            )}
            {nearbyLoading ? (
              <div className="loading-spinner" style={{margin:'40px auto'}}></div>
            ) : !locationError && nearbyPlayers.length === 0 ? (
              <div className="empty-state"><p>No players found nearby. Check back later!</p></div>
            ) : nearbyPlayers.map(player => (
              <div key={player._id} style={{...s.feedCard, display: 'flex', alignItems: 'center', gap: '16px'}} className="glass-card">
                <div style={{...s.avatar, width:'50px', height:'50px', fontSize:'1.2rem'}}>
                  {player.avatar ? <img src={player.avatar} alt={player.fullName} style={{width:'100%', height:'100%', borderRadius:'50%', objectFit:'cover'}} /> : (player.fullName || player.username || 'P').charAt(0).toUpperCase()}
                </div>
                <div style={{flex: 1}}>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: '#1f2937', marginBottom: '2px' }}>
                    {player.fullName || player.username}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#6b7280', display: 'flex', gap: '10px' }}>
                    <span>{player.userType === 'groundOwner' ? '🏟️ Ground Owner' : '🏏 Player'}</span>
                    {player.stats && <span>⭐ {player.stats.matchesPlayed || 0} Matches</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button onClick={() => navigate(`/chat/${player._id}`)} className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem', width: '100px' }}>
                    💬 Chat
                  </button>
                  <button onClick={() => navigate(`/profile/${player._id}`)} style={{ padding: '6px 12px', fontSize: '0.8rem', width: '100px', background: 'transparent', border: '1px solid #10b981', color: '#10b981', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>
                    👤 Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tournaments Tab */}
        {activeTab === 'tournaments' && (
          <div style={s.list}>
            {tournaments.length === 0 ? <div className="empty-state"><p>No tournaments available.</p></div> : tournaments.map(t => (
              <div key={t._id} style={{ padding: '18px', cursor: 'pointer', background: '#fff' }} className="glass-card" onClick={() => navigate(`/tournaments/${t._id}`)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#1f2937' }}>{t.name}</h3>
                  <span className={`badge ${t.status === 'open' ? 'badge-success' : t.status === 'ongoing' ? 'badge-warning' : 'badge-info'}`}>{t.status}</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '0.82rem', color: '#4b5563' }}>
                  <span>🏟️ {t.location || 'TBD'}</span>
                  <span>👥 {t.teams?.length || 0}/{t.maxTeams}</span>
                  {t.prize && <span>💰 {t.prize}</span>}
                  <span>📅 {new Date(t.startDate).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  )
}

const statusColors = {
  available: { background: '#ecfdf5', color: '#10b981', border: '1px solid #d1fae5' },
  looking: { background: '#eff6ff', color: '#3b82f6', border: '1px solid #bfdbfe' },
  practice: { background: '#fffbeb', color: '#f59e0b', border: '1px solid #fde68a' },
  busy: { background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca' },
}
const statusLabels = { available: '✅ Available', looking: '🔍 Looking', practice: '🏏 Practice', busy: '⏸ Busy' }

const s = {
  page: { minHeight: '100vh', background: '#f5f7fa' },
  content: { paddingTop: '76px', paddingBottom: '76px', maxWidth: '680px', margin: '0 auto', padding: '76px 16px 76px' },
  liveBanner: { marginBottom: '16px', padding: '14px', background: '#fef2f2', borderColor: '#fecaca', boxShadow: 'none' },
  liveHeader: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', fontWeight: 700, color: '#ef4444', marginBottom: '8px' },
  liveDot: { width: '8px', height: '8px', background: '#ef4444', borderRadius: '50%', display: 'inline-block', animation: 'pulse 1.5s infinite' },
  liveScroll: { display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '4px' },
  liveCard: { minWidth: '180px', padding: '10px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', cursor: 'pointer' },
  postBox: { padding: '18px', marginBottom: '16px', background: '#ffffff' },
  postHeader: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' },
  avatar: { width: '40px', height: '40px', borderRadius: '50%', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.95rem', flexShrink: 0 },
  textarea: { width: '100%', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px', color: '#1f2937', fontSize: '0.9rem', resize: 'none', fontFamily: 'inherit' },
  postFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', flexWrap: 'wrap', gap: '8px' },
  statusSelect: { background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '6px 10px', color: '#4b5563', fontSize: '0.8rem', outline: 'none', appearance: 'auto', maxWidth: '160px' },
  tabs: { display: 'flex', gap: '4px', marginBottom: '16px', padding: '4px', background: '#ffffff' },
  tab: { flex: 1, padding: '8px', borderRadius: '8px', background: 'transparent', color: '#64748b', fontWeight: 600, fontSize: '0.8rem', border: 'none', cursor: 'pointer', transition: 'all 0.2s' },
  tabActive: { background: '#ecfdf5', color: '#10b981' },
  list: { display: 'flex', flexDirection: 'column', gap: '12px' },
  feedCard: { padding: '16px', background: '#ffffff' },
  feedHeader: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '12px' },
}
