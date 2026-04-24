const Booking = require('../models/Booking');
const Ground = require('../models/Ground');

// Create booking
const createBooking = async (bookingData) => {
  // Check for overlapping bookings
  const existingBooking = await Booking.findOne({
    ground: bookingData.ground,
    date: bookingData.date,
    'timeSlot.startTime': bookingData.timeSlot.startTime,
    status: { $in: ['pending', 'confirmed'] },
  });
  if (existingBooking) {
    throw { status: 409, message: 'This time slot is already booked' };
  }
  const booking = await Booking.create(bookingData);
  return booking;
};

// Get bookings by user
const getUserBookings = async (userId) => {
  return await Booking.find({ user: userId })
    .populate('ground', 'name location pricePerHour')
    .sort({ date: -1 })
    .lean();
};

// Get bookings for a ground (for owner)
const getGroundBookings = async (groundId) => {
  return await Booking.find({ ground: groundId })
    .populate('user', 'username fullName phone')
    .sort({ date: -1 })
    .lean();
};

// Get all bookings for all grounds owned by a specific owner
const getOwnerBookings = async (ownerId) => {
  const ownerGrounds = await Ground.find({ owner: ownerId }).select('_id name location');
  const groundIds = ownerGrounds.map(g => g._id);
  
  return await Booking.find({ ground: { $in: groundIds } })
    .populate('user', 'username fullName phone')
    .populate('ground', 'name location')
    .sort({ date: -1 })
    .lean();
};

// Update booking status
const updateBookingStatus = async (bookingId, userId, status) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw { status: 404, message: 'Booking not found' };
  booking.status = status;
  if (status === 'cancelled') booking.paymentStatus = 'refunded';
  await booking.save();
  return booking;
};

// Get bookings for a specific date and ground (for availability check)
const getBookingsForDate = async (groundId, date) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  return await Booking.find({
    ground: groundId,
    date: { $gte: startOfDay, $lte: endOfDay },
    status: { $in: ['pending', 'confirmed'] },
  }).lean();
};

module.exports = { createBooking, getUserBookings, getGroundBookings, getOwnerBookings, updateBookingStatus, getBookingsForDate };
