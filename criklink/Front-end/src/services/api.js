// API Configuration and Service Functions
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper function for API calls
const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };
  // Add auth token if available
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  try {
    const response = await fetch(url, config);
    let data;
    try {
      data = await response.json();
    } catch (jsonError) {
      const text = await response.text();
      throw new Error(`Server returned non-JSON response: ${text || response.statusText}`);
    }
    if (!response.ok) {
      const errorMsg = data.error || data.message || `HTTP ${response.status}: ${response.statusText}`;
      throw new Error(errorMsg);
    }
    return data;
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError') || error.name === 'TypeError') {
      throw new Error('Cannot connect to server. Make sure the backend is running on http://localhost:5000');
    }
    throw error;
  }
};

// User API
export const userAPI = {
  register: async (userData) => apiCall('/users/register', { method: 'POST', body: JSON.stringify(userData) }),
  login: async (credentials) => apiCall('/users/login', { method: 'POST', body: JSON.stringify(credentials) }),
  logout: async () => apiCall('/users/logout', { method: 'POST' }),
  getProfile: async (userId) => apiCall(`/users/profile/${userId || localStorage.getItem('userId')}`, { method: 'GET' }),
  updateProfile: async (data, userId) => apiCall(`/users/profile/${userId || localStorage.getItem('userId')}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateLocation: async (data) => apiCall('/users/location', { method: 'PUT', body: JSON.stringify(data) }),
  getNearbyPlayers: async (userId, latitude, longitude) => apiCall(`/users/nearby?userId=${userId}&latitude=${latitude}&longitude=${longitude}`, { method: 'GET' }),
};

// Post API
export const postAPI = {
  getAllPosts: async (page = 1, limit = 20) => apiCall(`/posts?page=${page}&limit=${limit}`, { method: 'GET' }),
  createPost: async (postData) => apiCall('/posts', { method: 'POST', body: JSON.stringify(postData) }),
  toggleLike: async (postId) => {
    const userId = localStorage.getItem('userId') || null;
    return apiCall(`/posts/${postId}/like`, { method: 'PUT', body: JSON.stringify({ userId }) });
  },
  deletePost: async (postId, data = {}) => apiCall(`/posts/${postId}`, { method: 'DELETE', body: JSON.stringify(data) }),
  getUserPosts: async (userId) => apiCall(`/posts/user/${userId}`, { method: 'GET' }),
};

// Ground API
export const groundAPI = {
  getAll: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return apiCall(`/grounds?${params}`, { method: 'GET' });
  },
  getById: async (id) => apiCall(`/grounds/${id}`, { method: 'GET' }),
  create: async (data) => apiCall('/grounds', { method: 'POST', body: JSON.stringify(data) }),
  update: async (id, data) => apiCall(`/grounds/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getMyGrounds: async () => apiCall('/grounds/owner/my', { method: 'GET' }),
  addReview: async (id, data) => apiCall(`/grounds/${id}/review`, { method: 'POST', body: JSON.stringify(data) }),
};

// Booking API
export const bookingAPI = {
  create: async (data) => apiCall('/bookings', { method: 'POST', body: JSON.stringify(data) }),
  getMyBookings: async () => {
    const userId = localStorage.getItem('userId');
    return apiCall(`/bookings/my?userId=${userId}`, { method: 'GET' });
  },
  getGroundBookings: async (groundId) => apiCall(`/bookings/ground/${groundId}`, { method: 'GET' }),
  getOwnerBookings: async () => apiCall('/bookings/owner/my-bookings', { method: 'GET' }),
  updateStatus: async (id, data) => apiCall(`/bookings/${id}/status`, { method: 'PUT', body: JSON.stringify(data) }),
  checkAvailability: async (groundId, date) => apiCall(`/bookings/availability/${groundId}/${date}`, { method: 'GET' }),
};

// Team API
export const teamAPI = {
  getAll: async () => apiCall('/teams', { method: 'GET' }),
  getById: async (id) => apiCall(`/teams/${id}`, { method: 'GET' }),
  create: async (data) => apiCall('/teams', { method: 'POST', body: JSON.stringify(data) }),
  update: async (id, data) => apiCall(`/teams/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getMyTeams: async () => {
    const userId = localStorage.getItem('userId');
    return apiCall(`/teams/my/teams?userId=${userId}`, { method: 'GET' });
  },
  addPlayer: (teamId, playerData) => apiCall(`/teams/${teamId}/players`, { method: 'POST', body: JSON.stringify(playerData) }),
  removePlayer: (teamId, playerName, captainId) => apiCall(`/teams/${teamId}/players/${playerName}`, { method: 'DELETE', body: JSON.stringify({ captainId }) }),
  deleteTeam: (teamId, captainId) => apiCall(`/teams/${teamId}`, { method: 'DELETE', body: JSON.stringify({ captainId }) }),
  updateCaptain: (teamId, newCaptainId, captainId) => apiCall(`/teams/${teamId}/captain`, { method: 'PUT', body: JSON.stringify({ newCaptainId, captainId }) }),
};

// Tournament API
export const tournamentAPI = {
  getAll: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return apiCall(`/tournaments?${params}`, { method: 'GET' });
  },
  getById: async (id) => apiCall(`/tournaments/${id}`, { method: 'GET' }),
  create: async (data) => apiCall('/tournaments', { method: 'POST', body: JSON.stringify(data) }),
  update: async (id, data) => apiCall(`/tournaments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getMyTournaments: async () => apiCall('/tournaments/organizer/my', { method: 'GET' }),
  registerTeam: async (tournamentId, teamId) => apiCall(`/tournaments/${tournamentId}/register`, { method: 'POST', body: JSON.stringify({ teamId }) }),
};

// Match API
export const matchAPI = {
  getAll: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return apiCall(`/matches?${params}`, { method: 'GET' });
  },
  getById: async (id) => apiCall(`/matches/${id}`, { method: 'GET' }),
  create: async (data) => apiCall('/matches', { method: 'POST', body: JSON.stringify(data) }),
  start: async (id, toss) => apiCall(`/matches/${id}/start`, { method: 'POST', body: JSON.stringify({ toss }) }),
  addDelivery: async (id, inningsIndex, delivery) => apiCall(`/matches/${id}/delivery`, { method: 'POST', body: JSON.stringify({ inningsIndex, delivery }) }),
  endInnings: async (id, inningsIndex) => apiCall(`/matches/${id}/end-innings`, { method: 'POST', body: JSON.stringify({ inningsIndex }) }),
  endMatch: async (id, result, playerOfMatch) => apiCall(`/matches/${id}/end`, { method: 'POST', body: JSON.stringify({ result, playerOfMatch }) }),
};

// Message API
export const messageAPI = {
  sendMessage: async (data) => apiCall('/messages', { method: 'POST', body: JSON.stringify(data) }),
  getChatHistory: async (userId, otherUserId) => apiCall(`/messages/${userId}/${otherUserId}`, { method: 'GET' }),
  getConversations: async (userId) => apiCall(`/messages/conversations/${userId}`, { method: 'GET' }),
};

export default { userAPI, postAPI, groundAPI, bookingAPI, teamAPI, tournamentAPI, matchAPI, messageAPI };
