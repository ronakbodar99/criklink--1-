const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  ground: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ground',
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  groundName: { type: String, required: true },
  userName: { type: String, required: true },
  date: { type: Date, required: true },
  timeSlot: {
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
  },
  duration: { type: Number, default: 1 }, // hours
  totalAmount: { type: Number, required: true },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending',
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'online', 'upi'],
    default: 'cash',
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending',
  },
  notes: { type: String, default: '' },
}, { timestamps: true });

bookingSchema.index({ ground: 1, date: 1 });
bookingSchema.index({ user: 1 });
bookingSchema.index({ status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
