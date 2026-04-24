const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { auth } = require('../middlewares/auth');

router.post('/', bookingController.createBooking);
router.get('/my', bookingController.getMyBookings);
router.get('/owner/my-bookings', auth, bookingController.getOwnerBookings);
router.get('/ground/:groundId', bookingController.getGroundBookings);
router.put('/:id/status', bookingController.updateStatus);
router.get('/availability/:groundId/:date', bookingController.checkAvailability);

module.exports = router;
