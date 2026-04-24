import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { messageAPI, userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import '../styles/Chat.css';

function Chat() {
  const { userId: otherUserId } = useParams(); // The ID of the person we are chatting with
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [otherUser, setOtherUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [distanceInfo, setDistanceInfo] = useState(null);
  
  const messagesEndRef = useRef(null);
  const pollIntervalRef = useRef(null);

  // Scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    // Fetch the other user's profile
    const fetchOtherUserProfile = async () => {
      try {
        const response = await userAPI.getProfile(otherUserId);
        if (response.success) {
          setOtherUser(response.user);
        }
      } catch (err) {
        console.error("Error fetching other user profile", err);
        setError("Could not load user profile.");
      }
    };
    
    fetchOtherUserProfile();
  }, [user, navigate, otherUserId]);

  const fetchMessages = async () => {
    try {
      if (!user?.id || !otherUserId) return;
      const response = await messageAPI.getChatHistory(user.id, otherUserId);
      if (response.success) {
        setMessages(response.messages);
      }
    } catch (err) {
      console.error("Error fetching messages", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    
    // Polling for new messages every 3 seconds
    pollIntervalRef.current = setInterval(fetchMessages, 3000);
    
    return () => clearInterval(pollIntervalRef.current);
  }, [user, otherUserId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    setError(null);
    setDistanceInfo(null);

    try {
      const response = await messageAPI.sendMessage({
        senderId: user.id,
        receiverId: otherUserId,
        text: newMessage
      });

      if (response.success) {
        setNewMessage('');
        // Optimistically add message
        setMessages([...messages, response.message]);
        scrollToBottom();
      }
    } catch (err) {
      console.error("Send message error:", err);
      setError(err.message || 'Failed to send message.');
      
      // Check if it's the 10km distance error
      if (err.message && err.message.includes('too far away')) {
          setDistanceInfo("This user is not nearby (> 10km). Chat is restricted.");
      }
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="chat-loading"><div className="spinner"></div></div>;

  return (
    <div className="chat-container">
      {/* Header */}
      <header className="chat-header">
        <button onClick={() => navigate(-1)} className="chat-back-button">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="chat-header-info">
          <div className="chat-avatar">
            {otherUser?.avatar ? (
               <img src={otherUser.avatar} alt="Avatar" />
            ) : (
               <span>{otherUser?.fullName?.charAt(0).toUpperCase() || otherUser?.username?.charAt(0).toUpperCase() || '?'}</span>
            )}
          </div>
          <div className="chat-title">
            <h2>{otherUser?.fullName || otherUser?.username || 'User'}</h2>
            {otherUser?.userType === 'groundOwner' && <span className="chat-badge">Ground Owner</span>}
          </div>
        </div>
      </header>

      {/* Warning/Error Banner */}
      {error && (
        <div className="chat-error-banner">
            {error}
            {distanceInfo && <p className="chat-distance-info">{distanceInfo}</p>}
        </div>
      )}

      {/* Messages Window */}
      <div className="chat-messages-area">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <p>No messages yet. Say hi to {otherUser?.fullName?.split(' ')[0] || 'them'}!</p>
            <p className="chat-privacy-note">Messages can only be sent to players within 10km.</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender === user.id;
            return (
              <div key={msg._id} className={`chat-bubble-wrapper ${isMine ? 'mine' : 'theirs'}`}>
                <div className="chat-bubble">
                  {msg.text}
                </div>
                <div className="chat-timestamp">
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="chat-input-area">
        <form onSubmit={handleSendMessage} className="chat-form">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={`Message ${otherUser?.fullName?.split(' ')[0] || ''}...`}
            disabled={sending}
            className="chat-input"
          />
          <button type="submit" disabled={!newMessage.trim() || sending} className="chat-send-btn">
            {sending ? '...' : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                 <line x1="22" y1="2" x2="11" y2="13"></line>
                 <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Chat;
