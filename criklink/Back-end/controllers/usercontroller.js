const userService = require('../services/userservice');

// POST /api/users/register
const register = async (req, res) => {
  try {
    const { username, email, password, phone, userType, fullName, groundName, groundLocation } = req.body;

    // Basic validation
    if (!email || !password || !phone) {
      return res.status(400).json({ error: 'Email, password, and phone are required' });
    }

    // Use email username if username not provided
    const finalUsername = username || email.split('@')[0];

    // Validate ground owner specific fields
    if (userType === 'groundOwner') {
      if (!groundName || !groundLocation) {
        return res.status(400).json({ error: 'Ground name and location are required for ground owners' });
      }
    }

    const result = await userService.registerUser({ 
      username: finalUsername, 
      email, 
      password, 
      phone, 
      userType, 
      fullName, 
      groundName, 
      groundLocation 
    });
    res.status(201).json({ message: 'Registration successful', ...result });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Registration failed' });
  }
};

// POST /api/users/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const result = await userService.loginUser({ email, password });
    res.status(200).json({ message: 'Login successful', ...result });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Login failed' });
  }
};

// POST /api/users/logout
const logout = (req, res) => {
  res.status(200).json({ message: 'Logout successful' });
};

// GET /api/users/profile/:id
const getProfile = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const user = await userService.getUserProfile(id);
    res.status(200).json({ success: true, user });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Failed to fetch profile' });
  }
};

// PUT /api/users/profile/:id
const updateProfile = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    const user = await userService.updateUserProfile(id, req.body);
    res.status(200).json({ success: true, user });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Failed to update profile' });
  }
};

// PUT /api/users/location
const updateLocation = async (req, res) => {
  try {
    const { userId, latitude, longitude } = req.body;
    if (!userId || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'User ID, latitude, and longitude are required' });
    }
    const user = await userService.updateUserLocation(userId, latitude, longitude);
    res.status(200).json({ success: true, user });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Failed to update location' });
  }
};

// GET /api/users/nearby
const getNearbyPlayers = async (req, res) => {
  try {
    const { userId, latitude, longitude } = req.query;
    
    if (!userId || !latitude || !longitude) {
      return res.status(400).json({ error: 'User ID, latitude, and longitude are required parameters' });
    }

    const players = await userService.getNearbyPlayers(userId, latitude, longitude);
    res.status(200).json({ success: true, players });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Failed to fetch nearby players' });
  }
};

module.exports = {
  login,
  register,
  logout,
  getProfile,
  updateProfile,
  updateLocation,
  getNearbyPlayers,
};