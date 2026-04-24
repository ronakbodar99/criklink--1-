const Ground = require('../models/Ground');
const Booking = require('../models/Booking');

// Create a new ground (ground owner)
const createGround = async (groundData) => {
  const ground = await Ground.create(groundData);
  return ground;
};

// Get all active grounds
const getAllGrounds = async (filters = {}) => {
  const query = { isActive: true };
  if (filters.location) {
    query.location = { $regex: filters.location, $options: 'i' };
  }
  if (filters.minPrice || filters.maxPrice) {
    query.pricePerHour = {};
    if (filters.minPrice) query.pricePerHour.$gte = Number(filters.minPrice);
    if (filters.maxPrice) query.pricePerHour.$lte = Number(filters.maxPrice);
  }
  const grounds = await Ground.find(query)
    .populate('owner', 'username fullName phone')
    .sort({ rating: -1 })
    .lean();
  return grounds;
};

// Get ground by ID
const getGroundById = async (groundId) => {
  const ground = await Ground.findById(groundId)
    .populate('owner', 'username fullName phone email')
    .populate('reviews.user', 'username fullName')
    .lean();
  if (!ground) throw { status: 404, message: 'Ground not found' };
  return ground;
};

// Get grounds by owner
const getGroundsByOwner = async (ownerId) => {
  const grounds = await Ground.find({ owner: ownerId }).lean();
  return grounds;
};

// Update ground
const updateGround = async (groundId, ownerId, updateData) => {
  const ground = await Ground.findOne({ _id: groundId, owner: ownerId });
  if (!ground) throw { status: 404, message: 'Ground not found or not authorized' };
  Object.assign(ground, updateData);
  await ground.save();
  return ground;
};

// Add review
const addReview = async (groundId, userId, userName, rating, comment) => {
  const ground = await Ground.findById(groundId);
  if (!ground) throw { status: 404, message: 'Ground not found' };
  ground.reviews.push({ user: userId, userName, rating, comment });
  // Recalculate average rating
  const totalRating = ground.reviews.reduce((sum, r) => sum + r.rating, 0);
  ground.rating = Math.round((totalRating / ground.reviews.length) * 10) / 10;
  ground.totalRatings = ground.reviews.length;
  await ground.save();
  return ground;
};

module.exports = { createGround, getAllGrounds, getGroundById, getGroundsByOwner, updateGround, addReview };
