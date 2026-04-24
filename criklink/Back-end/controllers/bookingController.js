const bookingService = require('../services/bookingService');
const Ground = require('../models/Ground');

// POST /api/bookings
exports.createBooking = async (req, res) => {
  try {
    const ground = await Ground.findById(req.body.groundId);
    if (!ground) return res.status(404).json({ success: false, error: 'Ground not found' });
    const bookingDate = new Date(req.body.date);
    bookingDate.setHours(0,0,0,0);
    const today = new Date();
    today.setHours(0,0,0,0);
    if (bookingDate < today) {
      return res.status(400).json({ success: false, error: 'Cannot book in the past' });
    }

    const bookingData = {
      ground: req.body.groundId,
      user: req.user?.id || req.body.userId,
      groundName: ground.name,
      userName: req.user?.username || req.body.userName || 'User',
      date: new Date(req.body.date),
      timeSlot: req.body.timeSlot,
      duration: req.body.duration || 1,
      totalAmount: ground.pricePerHour * (req.body.duration || 1),
      paymentMethod: req.body.paymentMethod || 'cash',
      notes: req.body.notes || '',
    };
    const booking = await bookingService.createBooking(bookingData);
    res.status(201).json({ success: true, booking });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message || 'Failed to create booking' });
  }
};

// GET /api/bookings/my
exports.getMyBookings = async (req, res) => {
  try {
    const userId = req.user?.id || req.query.userId;
    const bookings = await bookingService.getUserBookings(userId);
    res.json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch bookings' });
  }
};

// GET /api/bookings/ground/:groundId
exports.getGroundBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getGroundBookings(req.params.groundId);
    res.json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch bookings' });
  }
};

// GET /api/bookings/owner/my-bookings
exports.getOwnerBookings = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const bookings = await bookingService.getOwnerBookings(ownerId);
    res.json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch owner bookings' });
  }
};

// PUT /api/bookings/:id/status
exports.updateStatus = async (req, res) => {
  try {
    const userId = req.user?.id || req.body.userId;
    const booking = await bookingService.updateBookingStatus(req.params.id, userId, req.body.status);
    res.json({ success: true, booking });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// GET /api/bookings/availability/:groundId/:date
exports.checkAvailability = async (req, res) => {
  try {
    const bookings = await bookingService.getBookingsForDate(req.params.groundId, req.params.date);
    const bookedSlots = bookings.map(b => b.timeSlot);
    res.json({ success: true, bookedSlots });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to check availability' });
  }
};
