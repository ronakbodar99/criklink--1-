const jwt = require('jsonwebtoken');
const User = require('../models/usermodel');

const JWT_SECRET = process.env.JWT_SECRET || 'criklink_secret_key';

// Auth middleware - verifies JWT token
const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'Invalid token. User not found.' });
    }

    req.user = { id: user._id, username: user.username, email: user.email, userType: user.userType };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired. Please login again.' });
    }
    return res.status(401).json({ error: 'Invalid token.' });
  }
};

// Optional auth - doesn't fail if no token, but sets req.user if present
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user) {
        req.user = { id: user._id, username: user.username, email: user.email, userType: user.userType };
      }
    }
  } catch (err) {
    // Silently ignore auth errors for optional auth
  }
  next();
};

// Ground owner only middleware
const groundOwnerOnly = (req, res, next) => {
  if (req.user && req.user.userType === 'groundOwner') {
    return next();
  }
  return res.status(403).json({ error: 'Access denied. Ground owners only.' });
};

module.exports = { auth, optionalAuth, groundOwnerOnly };
