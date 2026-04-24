import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { useAuth } from '../context/AuthContext'
import { groundAPI, bookingAPI } from '../services/api'

export default function Grounds() {
  const { user } = useAuth()
  const [grounds, setGrounds] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: '', location: '', pricePerHour: '', description: '', facilities: '', contactPhone: '' })
  const [myBookings, setMyBookings] = useState([])
  const [ownerBookings, setOwnerBookings] = useState([])
  const [activeView, setActiveView] = useState('browse')
  const navigate = useNavigate()

  useEffect(() => {
    loadGrounds()
    bookingAPI.getMyBookings().then(r => r.success && setMyBookings(r.bookings || [])).catch(() => {})
    if (user?.userType === 'groundOwner') {
      bookingAPI.getOwnerBookings().then(r => r.success && setOwnerBookings(r.bookings || [])).catch(() => {})
    }
  }, [user?.userType])

  const loadGrounds = async () => {
    try { setLoading(true); const res = await groundAPI.getAll(); if (res.success) setGrounds(res.grounds || []) }
    catch (e) { console.error(e) } finally { setLoading(false) }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      const res = await groundAPI.create({ ...form, pricePerHour: Number(form.pricePerHour), facilities: form.facilities.split(',').map(f => f.trim()).filter(Boolean) })
      if (res.success) { setShowCreate(false); loadGrounds(); setForm({ name: '', location: '', pricePerHour: '', description: '', facilities: '', contactPhone: '' }) }
    } catch (err) { alert(err.message) }
  }

  const [bookingModal, setBookingModal] = useState(null)
  const [bookForm, setBookForm] = useState({ date: '', startTime: '06:00', endTime: '07:00', paymentMethod: 'cash' })

  const handleBook = async (e) => {
    e.preventDefault()
    try {
      const res = await bookingAPI.create({ groundId: bookingModal._id, userId: user?.id || localStorage.getItem('userId'), userName: user?.fullName || localStorage.getItem('userName'), date: bookForm.date, timeSlot: { startTime: bookForm.startTime, endTime: bookForm.endTime }, duration: 1, paymentMethod: bookForm.paymentMethod })
      if (res.success) { alert('Booking confirmed!'); setBookingModal(null); bookingAPI.getMyBookings().then(r => r.success && setMyBookings(r.bookings || [])) }
    } catch (err) { alert(err.message) }
  }

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.content}>
        <div style={s.header}>
          <h1 style={s.title}>🏟️ Cricket Grounds</h1>
          <div style={s.viewTabs} className="glass-card">
            <button onClick={() => setActiveView('browse')} style={{...s.viewTab, ...(activeView==='browse' ? s.viewTabActive : {})}}>Browse</button>
            <button onClick={() => setActiveView('bookings')} style={{...s.viewTab, ...(activeView==='bookings' ? s.viewTabActive : {})}}>My Bookings</button>
            {user?.userType === 'groundOwner' && (
              <button onClick={() => setActiveView('received')} style={{...s.viewTab, ...(activeView==='received' ? s.viewTabActive : {})}}>Received Bookings</button>
            )}
          </div>
        </div>

        {user?.userType === 'groundOwner' && (
          <button onClick={() => setShowCreate(!showCreate)} className="btn-primary" style={{ marginBottom: '14px', width: '100%' }}>
            {showCreate ? 'Cancel' : '+ Register New Ground'}
          </button>
        )}

        {showCreate && (
          <form onSubmit={handleCreate} style={s.createForm} className="glass-card fade-in">
            <h3 style={{ marginBottom: '12px', color: '#10b981' }}>Register Ground</h3>
            <input placeholder="Ground Name" value={form.name} onChange={e => setForm(p=>({...p, name: e.target.value}))} className="input-field" required style={s.fi} />
            <input placeholder="Location" value={form.location} onChange={e => setForm(p=>({...p, location: e.target.value}))} className="input-field" required style={s.fi} />
            <input placeholder="Price per Hour (₹)" type="number" value={form.pricePerHour} onChange={e => setForm(p=>({...p, pricePerHour: e.target.value}))} className="input-field" required style={s.fi} />
            <textarea placeholder="Description" value={form.description} onChange={e => setForm(p=>({...p, description: e.target.value}))} className="input-field" rows="2" style={{...s.fi, resize:'none'}} />
            <input placeholder="Facilities (comma-separated)" value={form.facilities} onChange={e => setForm(p=>({...p, facilities: e.target.value}))} className="input-field" style={s.fi} />
            <input placeholder="Contact Phone" value={form.contactPhone} onChange={e => setForm(p=>({...p, contactPhone: e.target.value}))} className="input-field" style={s.fi} />
            <button type="submit" className="btn-primary" style={{ width: '100%' }}>Register Ground</button>
          </form>
        )}

        {activeView === 'browse' && (
          loading ? <div className="loading-spinner" style={{margin:'50px auto'}}></div> :
          <div style={s.grid}>
            {grounds.length === 0 ? <div className="empty-state"><p>No grounds registered yet.</p></div> : grounds.map(g => (
              <div key={g._id} style={s.card} className="glass-card">
                <div style={s.cardTop}>
                  <div style={s.groundIcon}>🏟️</div>
                  <div style={{flex:1}}>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#1f2937' }}>{g.name}</h3>
                    <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>📍 {g.location}</p>
                  </div>
                  <span style={{ fontSize: '0.82rem', color: '#fbbf24', fontWeight: 700 }}>⭐ {g.rating || 'New'}</span>
                </div>
                {g.description && <p style={{ fontSize: '0.85rem', color: '#4b5563', marginBottom: '10px' }}>{g.description}</p>}
                {g.facilities?.length > 0 && (
                  <div style={s.facilities}>{g.facilities.map((f,i) => <span key={i} style={s.facilityTag}>{f}</span>)}</div>
                )}
                <div style={s.cardBottom}>
                  <span style={s.price}>₹{g.pricePerHour}<span style={{ fontSize: '0.8rem', fontWeight: 500, color: '#9ca3af' }}>/hr</span></span>
                  <button className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.85rem' }} onClick={() => { setBookingModal(g); setBookForm({ date: '', startTime: '06:00', endTime: '07:00', paymentMethod: 'cash' }) }}>Book Now</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeView === 'bookings' && (
          <div style={s.bookingsList}>
            {myBookings.length === 0 ? <div className="empty-state"><p>No bookings yet.</p></div> : myBookings.map(b => (
              <div key={b._id} style={{ padding: '16px', background: '#ffffff' }} className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <h4 style={{ fontWeight: 800, color: '#1f2937' }}>{b.groundName}</h4>
                  <span className={`badge ${b.status==='confirmed' ? 'badge-success' : b.status==='cancelled' ? 'badge-danger' : 'badge-warning'}`}>{b.status}</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#4b5563', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                  <span>📅 {new Date(b.date).toLocaleDateString()}</span>
                  <span>⏰ {b.timeSlot?.startTime} - {b.timeSlot?.endTime}</span>
                  <span style={{fontWeight: 600, color: '#10b981'}}>💰 ₹{b.totalAmount}</span>
                  <span>💳 {b.paymentMethod}</span>
                </div>
                {b.status === 'pending' && (
                  <button onClick={async () => { await bookingAPI.updateStatus(b._id, { status: 'cancelled', userId: user?.id }); bookingAPI.getMyBookings().then(r => r.success && setMyBookings(r.bookings || [])); }} className="btn-danger" style={{ marginTop: '10px', padding: '6px 14px', fontSize: '0.8rem' }}>Cancel</button>
                )}
              </div>
            ))}
          </div>
        )}

        {activeView === 'received' && user?.userType === 'groundOwner' && (
          <div style={s.bookingsList}>
            {ownerBookings.length === 0 ? <div className="empty-state"><p>No received bookings yet.</p></div> : ownerBookings.map(b => (
              <div key={b._id} style={{ padding: '16px', background: '#ffffff' }} className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <h4 style={{ fontWeight: 800, color: '#1f2937' }}>{b.ground?.name || b.groundName}</h4>
                  <span className={`badge ${b.status==='confirmed' ? 'badge-success' : b.status==='cancelled' ? 'badge-danger' : 'badge-warning'}`}>{b.status}</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#4b5563', display: 'flex', gap: '14px', flexWrap: 'wrap', marginBottom: '6px' }}>
                  <span>👤 {b.user?.fullName || b.userName}</span>
                  <span>📞 {b.user?.phone || 'N/A'}</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#4b5563', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                  <span>📅 {new Date(b.date).toLocaleDateString()}</span>
                  <span>⏰ {b.timeSlot?.startTime} - {b.timeSlot?.endTime}</span>
                  <span style={{fontWeight: 600, color: '#10b981'}}>💰 ₹{b.totalAmount}</span>
                  <span>💳 {b.paymentMethod}</span>
                </div>
                {b.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                    <button onClick={async () => { await bookingAPI.updateStatus(b._id, { status: 'confirmed' }); bookingAPI.getOwnerBookings().then(r => r.success && setOwnerBookings(r.bookings || [])); }} className="btn-success" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>Confirm</button>
                    <button onClick={async () => { await bookingAPI.updateStatus(b._id, { status: 'cancelled' }); bookingAPI.getOwnerBookings().then(r => r.success && setOwnerBookings(r.bookings || [])); }} className="btn-danger" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>Reject</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {bookingModal && (
          <div style={s.modalOverlay} onClick={() => setBookingModal(null)}>
            <div style={s.modal} onClick={e => e.stopPropagation()} className="glass-card fade-in">
              <h2 style={{ marginBottom: '4px', color: '#1f2937', fontWeight: 800 }}>Book {bookingModal.name}</h2>
              <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '18px' }}>₹{bookingModal.pricePerHour}/hr • {bookingModal.location}</p>
              <form onSubmit={handleBook}>
                <label style={s.fl}>Date</label>
                <input type="date" value={bookForm.date} min={new Date().toISOString().split('T')[0]} onChange={e => setBookForm(p=>({...p,date:e.target.value}))} className="input-field" required style={{ marginBottom: '10px' }} />
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                  <div style={{flex:1}}>
                    <label style={s.fl}>Start Time</label>
                    <select value={bookForm.startTime} onChange={e => setBookForm(p=>({...p,startTime:e.target.value}))} className="input-field">
                      {timeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div style={{flex:1}}>
                    <label style={s.fl}>End Time</label>
                    <select value={bookForm.endTime} onChange={e => setBookForm(p=>({...p,endTime:e.target.value}))} className="input-field">
                      {timeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <label style={s.fl}>Payment Method</label>
                <select value={bookForm.paymentMethod} onChange={e => setBookForm(p=>({...p,paymentMethod:e.target.value}))} className="input-field" style={{ marginBottom: '16px' }}>
                  <option value="cash">💵 Cash</option>
                  <option value="upi">📱 UPI</option>
                  <option value="online">💳 Online</option>
                </select>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="button" onClick={() => setBookingModal(null)} className="btn-secondary" style={{flex:1}}>Cancel</button>
                  <button type="submit" className="btn-primary" style={{flex:1}}>Confirm</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  )
}

const timeOptions = ['06:00','07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00']

const s = {
  page: { minHeight: '100vh', background: '#f5f7fa' },
  content: { paddingTop: '76px', paddingBottom: '76px', maxWidth: '880px', margin: '0 auto', padding: '76px 16px 76px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' },
  title: { fontSize: '1.4rem', fontWeight: 800, color: '#1f2937' },
  viewTabs: { display: 'flex', gap: '4px', padding: '4px', borderRadius: '10px', background: '#ffffff' },
  viewTab: { padding: '7px 14px', borderRadius: '8px', background: 'transparent', color: '#64748b', fontWeight: 600, fontSize: '0.8rem', border: 'none', cursor: 'pointer', transition: 'all 0.2s' },
  viewTabActive: { background: '#ecfdf5', color: '#10b981' },
  createForm: { padding: '20px', marginBottom: '16px', background: '#ffffff' },
  fi: { marginBottom: '8px' },
  fl: { fontSize: '0.8rem', fontWeight: 600, color: '#4a5568', display: 'block', marginBottom: '4px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' },
  card: { padding: '18px', background: '#ffffff' },
  cardTop: { display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '10px' },
  groundIcon: { fontSize: '1.8rem', background: '#ecfdf5', borderRadius: '10px', width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  facilities: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' },
  facilityTag: { fontSize: '0.7rem', padding: '3px 8px', background: '#f3e8ff', color: '#7c3aed', borderRadius: '10px', fontWeight: 600, border: '1px solid #e9d5ff' },
  cardBottom: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f3f4f6', paddingTop: '14px' },
  price: { fontSize: '1.2rem', fontWeight: 800, color: '#10b981' },
  bookingsList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '16px' },
  modal: { width: '100%', maxWidth: '450px', padding: '24px', background: '#ffffff', borderRadius: '14px', maxHeight: '90vh', overflowY: 'auto' },
}
