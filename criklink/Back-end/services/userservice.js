const User = require('../models/usermodel');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'criklink_secret_key';
const JWT_EXPIRES_IN = '7d';

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

// Register a new user
const registerUser = async ({ username, email, password, phone, userType, fullName, groundName, groundLocation }) => {
  // Check if user already exists
  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    const field = existingUser.email === email ? 'Email' : 'Username';
    throw { status: 409, message: `${field} already exists` };
  }

  // Prepare user data
  const userData = {
    username,
    email,
    password,
    phone,
    userType: userType || 'player',
    fullName: fullName || username,
  };

  // Add ground owner specific fields
  if (userType === 'groundOwner') {
    userData.groundName = groundName || '';
    userData.groundLocation = groundLocation || '';
  }

  // Create user (password is hashed by the pre-save hook in the model)
  const user = await User.create(userData);

  const token = generateToken(user._id);

  // If ground owner, auto-create their ground
  if (userType === 'groundOwner' && groundName) {
    try {
      const Ground = require('../models/Ground');
      await Ground.create({
        owner: user._id,
        name: groundName,
        location: groundLocation || '',
        pricePerHour: 500,
        facilities: ['Pitch', 'Washroom'],
        description: `Cricket ground managed by ${fullName || username}`,
      });
    } catch (e) {
      console.error('Auto-create ground failed:', e.message);
    }
  }

  return {
    token,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      userType: user.userType,
      groundName: user.groundName,
      groundLocation: user.groundLocation,
      stats: user.stats,
      teams: user.teams,
    },
  };
};

// Login user
const loginUser = async ({ email, password }) => {
  // Find user and explicitly select password (it's hidden by default)
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw { status: 401, message: 'Invalid email or password' };
  }

  // Compare password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw { status: 401, message: 'Invalid email or password' };
  }

  const token = generateToken(user._id);

  return {
    token,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      userType: user.userType,
      groundName: user.groundName,
      groundLocation: user.groundLocation,
      stats: user.stats,
      teams: user.teams,
      avatar: user.avatar,
    },
  };
};

// Get user profile by ID
const getUserProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw { status: 404, message: 'User not found' };
  }
  return user;
};

// Update user profile
const updateUserProfile = async (userId, updateData) => {
  const user = await User.findById(userId);
  if (!user) throw { status: 404, message: 'User not found' };
  if (updateData.fullName !== undefined) user.fullName = updateData.fullName;
  if (updateData.phone !== undefined) user.phone = updateData.phone;
  if (updateData.avatar !== undefined) user.avatar = updateData.avatar;
  if (updateData.bio !== undefined) user.bio = updateData.bio;
  await user.save();
  return user;
};

// Update user location
const updateUserLocation = async (userId, latitude, longitude) => {
  const user = await User.findById(userId);
  if (!user) throw { status: 404, message: 'User not found' };
  
  user.location = {
    type: 'Point',
    coordinates: [longitude, latitude] // GeoJSON is [longitude, latitude]
  };
  
  await user.save();
  return user;
};

// Get nearby players
const getNearbyPlayers = async (userId, latitude, longitude, maxDistance = 10000) => {
  if (!latitude || !longitude) {
    throw { status: 400, message: 'Latitude and longitude are required' };
  }

  let excludeId;
  try {
    excludeId = new mongoose.Types.ObjectId(userId);
  } catch {
    excludeId = userId; // fallback if already an ObjectId or invalid
  }

  const nearbyUsers = await User.find({
    _id: { $ne: excludeId },
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [parseFloat(longitude), parseFloat(latitude)]
        },
        $maxDistance: maxDistance
      }
    }
  }).select('username fullName avatar userType stats bio');

  return nearbyUsers;
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  updateUserLocation,
  getNearbyPlayers,
};
