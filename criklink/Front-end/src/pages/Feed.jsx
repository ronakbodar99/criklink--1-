import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import '../styles/Feed.css'
import { postAPI } from '../services/api'
import { usePosts } from '../context/PostContext.jsx'

// Add this helper function at the top level
const checkBackendConnection = async () => {
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  try {
    const response = await fetch(`${API_BASE_URL.replace('/api', '')}/`);
    return response.ok;
  } catch (error) {
    return false;
  }
};

function Feed() {
  const { posts, loading, fetchPosts, handleLike, handleDelete, addPost } = usePosts();
  const [postMessage, setPostMessage] = useState('')
  const [posting, setPosting] = useState(false)
  const [availabilityStatus, setAvailabilityStatus] = useState('available')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const navigate = useNavigate()

  const userName = localStorage.getItem('userName') || 'User'
  const userType = localStorage.getItem('userType') || 'player'
  const userId = localStorage.getItem('userId') || null

  // Check if user is logged in
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn')
    if (!isLoggedIn) {
      navigate('/login')
    }
  }, [navigate])

  
  
  const handlePost = async () => {
    if (!postMessage.trim() || posting) return

    try {
      setPosting(true)
      
      // Check backend connection first
      const backendOnline = await checkBackendConnection()
      if (!backendOnline) {
        alert('Cannot connect to backend server. Please make sure the backend is running on http://localhost:5000')
        setPosting(false)
        return
      }
      
      const response = await postAPI.createPost({
        message: postMessage,
        availabilityStatus: availabilityStatus,
        authorName: userName,
        userType: userType,
        userId: userId,
        distance: 'You',
      })

      if (response.success && response.post) {
        // Add the new post to the beginning of the list using context
        addPost(response.post);
        setPostMessage('')
        setAvailabilityStatus('available')
      } else {
        const errorMsg = response.error || 'Failed to post. Please try again.'
        console.error('Post failed:', response)
        alert(`Error: ${errorMsg}`)
      }
    } catch (error) {
      console.error('Error creating post:', error)
      const errorMsg = error.message || 'Failed to post. Please check your connection and try again.'
      alert(`Error: ${errorMsg}`)
    } finally {
      setPosting(false)
    }
  }

  
  const handleLoadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    fetchPosts(nextPage, true)
  }

  const handleRefresh = () => {
    setPage(1)
    setHasMore(true)
    fetchPosts(1, false)
  }

  return (
    <div className="feed-container">
      {/* Header */}
      <header className="feed-header">
        <div className="feed-header-content">
          <Link to="/home" className="back-button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="feed-title">Status Feed</h1>
          <button onClick={handleRefresh} className="refresh-button" title="Refresh">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="feed-main">
        <div className="feed-content">
          {/* Post Box */}
          <div className="feed-post-box">
            <div className="feed-post-box-header">
              <div className="feed-user-avatar">{userName.charAt(0).toUpperCase()}</div>
              <div className="feed-user-info">
                <div className="feed-user-name">{userName}</div>
                <div className="feed-user-type">{userType === 'groundOwner' ? 'Ground Owner' : 'Player'}</div>
              </div>
            </div>
            <textarea
              placeholder="What's happening? Share your availability..."
              value={postMessage}
              onChange={(e) => setPostMessage(e.target.value)}
              rows="4"
              maxLength={500}
              className="feed-textarea"
            />
            <div className="feed-post-box-footer">
              <div className="feed-availability-selector">
                <label>Status:</label>
                <select
                  value={availabilityStatus}
                  onChange={(e) => setAvailabilityStatus(e.target.value)}
                  className="feed-status-select"
                >
                  <option value="available">✓ Available</option>
                  <option value="looking">🔍 Looking for Players</option>
                  <option value="practice">🏏 Practice Session</option>
                  <option value="busy">⏸ Busy</option>
                </select>
              </div>
              <div className="feed-post-actions">
                <span className={`feed-char-count ${postMessage.length > 450 ? 'warning' : ''}`}>
                  {postMessage.length}/500
                </span>
                <button
                  onClick={handlePost}
                  className="feed-post-button"
                  disabled={!postMessage.trim() || posting}
                >
                  {posting ? 'Posting...' : 'Post'}
                </button>
              </div>
            </div>
          </div>

          {/* Posts Feed */}
          <div className="feed-posts">
            {loading && posts.length === 0 ? (
              <div className="feed-loading">
                <div className="feed-spinner"></div>
                <p>Loading posts...</p>
              </div>
            ) : posts.length === 0 ? (
              <div className="feed-empty">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="feed-empty-icon">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <h3>No posts yet</h3>
                <p>Be the first to share your availability!</p>
              </div>
            ) : (
              <>
                {posts.map((post) => (
                  <div key={post.id} className="feed-post-card">
                    <div className="feed-post-header">
                      <div className="feed-post-author">
                        <div className="feed-post-avatar">{post.playerName.charAt(0).toUpperCase()}</div>
                        <div className="feed-post-author-info">
                          <div className="feed-post-author-row">
                            <span className="feed-post-author-name">{post.playerName}</span>
                            {post.authorType === 'groundOwner' && (
                              <span className="feed-author-type">Ground Owner</span>
                            )}
                            {post.availabilityStatus && (
                              <span className={`feed-status-badge feed-status-${post.availabilityStatus}`}>
                                {post.availabilityStatus === 'available' && '✓ Available'}
                                {post.availabilityStatus === 'looking' && '🔍 Looking'}
                                {post.availabilityStatus === 'practice' && '🏏 Practice'}
                                {post.availabilityStatus === 'busy' && '⏸ Busy'}
                              </span>
                            )}
                          </div>
                          <div className="feed-post-meta">
                            <span className="feed-post-time">{post.time}</span>
                            {post.distance && (
                              <>
                                <span className="feed-post-separator">•</span>
                                <span className="feed-post-distance">{post.distance}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="feed-post-content">{post.message}</div>
                    <div className="feed-post-actions-bar">
                      <button
                        onClick={() => handleLike(post.id)}
                        className={`feed-action-button feed-like-button ${post.isLiked ? 'liked' : ''}`}
                        title={post.isLiked ? 'Unlike' : 'Like'}
                      >
                        <svg viewBox="0 0 24 24" fill={post.isLiked ? 'currentColor' : 'none'} stroke="currentColor">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                        <span>{post.likes || 0}</span>
                      </button>
                      {/* Only show chat if post has an author and it's not yourself */}
                      {post.authorId && post.authorId.toString() !== userId && (
                        <button
                          onClick={() => navigate(`/chat/${post.authorId}`)}
                          className="feed-action-button feed-chat-button"
                          title="Chat"
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                          </svg>
                          <span>Chat</span>
                        </button>
                      )}
                      {(post.authorId === userId || post.playerName === userName) && (
                        <button
                          onClick={() => handleDelete(post.id)}
                          className="feed-action-button feed-delete-button"
                          title="Delete Post"
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {hasMore && !loading && (
                  <div className="feed-load-more">
                    <button onClick={handleLoadMore} className="feed-load-more-button">
                      Load More Posts
                    </button>
                  </div>
                )}
                {loading && posts.length > 0 && (
                  <div className="feed-loading-more">
                    <div className="feed-spinner-small"></div>
                    <span>Loading more...</span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="feed-bottom-nav">
        <Link to="/home" className="feed-nav-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>Home</span>
        </Link>
        <Link to="/feed" className="feed-nav-item active">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span>Feed</span>
        </Link>
        <Link to="/profile" className="feed-nav-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
          </svg>
          <span>Profile</span>
        </Link>
        <Link to="/messages" className="feed-nav-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span>Messages</span>
        </Link>
      </div>
    </div>
  )
}

export default Feed
