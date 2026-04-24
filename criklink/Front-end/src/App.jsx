import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { PostProvider } from './context/PostContext.jsx'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import Profile from './pages/Profile'
import Grounds from './pages/Grounds'
import Teams from './pages/Teams'
import Tournaments from './pages/Tournaments'
import Matches from './pages/Matches'
import ScoreMatch from './pages/ScoreMatch'
import Feed from './pages/Feed'
import Chat from './pages/Chat'
import Conversations from './pages/Conversations'

function App() {
  return (
    <AuthProvider>
      <PostProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/home" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/:id" element={<Profile />} />
            <Route path="/grounds" element={<Grounds />} />
            <Route path="/grounds/:id" element={<Grounds />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/tournaments" element={<Tournaments />} />
            <Route path="/tournaments/:id" element={<Tournaments />} />
            <Route path="/matches" element={<Matches />} />
            <Route path="/matches/:id" element={<ScoreMatch />} />
            <Route path="/score/:id" element={<ScoreMatch />} />
            <Route path="/feed" element={<Feed />} />
            <Route path="/chat/:userId" element={<Chat />} />
            <Route path="/messages" element={<Conversations />} />
            <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </PostProvider>
    </AuthProvider>
  )
}

export default App
