import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { messageAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import '../styles/Conversations.css';

function Conversations() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchConversations = async () => {
      try {
        const response = await messageAPI.getConversations(user.id);
        if (response.success) {
          setConversations(response.conversations);
        }
      } catch (err) {
        console.error("Fetch conversations error:", err);
        setError("Failed to load conversations.");
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, [user, navigate]);

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    
    // If today, show time
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    // If this year, show month/day
    if (date.getFullYear() === now.getFullYear()) {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
    
    // Otherwise show full date
    return date.toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="conversations-container">
      <header className="conversations-header">
        <button onClick={() => navigate(-1)} className="conversations-back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <h1>Messages</h1>
      </header>
      
      <div className="conversations-list">
        {loading ? (
          <div className="conversations-loading"><div className="spinner"></div></div>
        ) : error ? (
          <div className="conversations-error">{error}</div>
        ) : conversations.length === 0 ? (
          <div className="conversations-empty">
             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
             </svg>
             <h2>No messages yet</h2>
             <p>Go to the feed to find nearby players to chat with!</p>
             <Link to="/feed" className="go-to-feed-btn">Go to Feed</Link>
          </div>
        ) : (
          conversations.map((conv) => (
            <Link to={`/chat/${conv.otherUserId}`} key={conv.otherUserId} className="conversation-card">
              <div className="conversation-avatar">
                {conv.user.avatar ? (
                  <img src={conv.user.avatar} alt={conv.user.username} />
                ) : (
                  <span>{(conv.user.fullName || conv.user.username).charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="conversation-details">
                <div className="conversation-header-row">
                   <span className="conversation-name">{conv.user.fullName || conv.user.username}</span>
                   <span className="conversation-time">{formatTime(conv.updatedAt)}</span>
                </div>
                <div className="conversation-last-message">
                   {conv.lastMessage}
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="conversations-bottom-nav">
        <Link to="/home" className="conversations-nav-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>Home</span>
        </Link>
        <Link to="/feed" className="conversations-nav-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
             <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
             <polyline points="14 2 14 8 20 8"></polyline>
             <line x1="16" y1="13" x2="8" y2="13"></line>
             <line x1="16" y1="17" x2="8" y2="17"></line>
             <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          <span>Feed</span>
        </Link>
        <Link to="/messages" className="conversations-nav-item active">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span>Messages</span>
        </Link>
        <Link to="/profile" className="conversations-nav-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
          </svg>
          <span>Profile</span>
        </Link>
      </div>
    </div>
  );
}

export default Conversations;
