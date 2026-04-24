const mongoose = require('mongoose');

const timeSlotSchema = new mongoose.Schema({
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  isAvailable: { type: Boolean, default: true },
});

const groundSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  pricePerHour: { type: Number, required: true, min: 0 },
  facilities: [{ type: String }],
  images: [{ type: String }],
  rating: { type: Number, default: 0, min: 0, max: 5 },
  totalRatings: { type: Number, default: 0 },
  reviews: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    userName: String,
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    createdAt: { type: Date, default: Date.now },
  }],
  timeSlots: [timeSlotSchema],
  isActive: { type: Boolean, default: true },
  contactPhone: { type: String, default: '' },
  openTime: { type: String, default: '06:00' },
  closeTime: { type: String, default: '22:00' },
}, { timestamps: true });

groundSchema.index({ owner: 1 });
groundSchema.index({ location: 1 });
groundSchema.index({ isActive: 1 });

module.exports = mongoose.model('Ground', groundSchema);
