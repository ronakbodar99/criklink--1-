const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  ground: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ground',
    default: null,
  },
  description: { type: String, default: '' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  maxTeams: { type: Number, required: true, min: 2 },
  entryFee: { type: Number, default: 0 },
  prize: { type: String, default: '' },
  format: {
    type: String,
    enum: ['T20', 'T10', 'ODI', 'Test', 'Custom'],
    default: 'T20',
  },
  oversPerInning: { type: Number, default: 20 },
  teams: [{
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
    teamName: String,
    registeredAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['registered', 'confirmed', 'eliminated', 'winner'],
      default: 'registered',
    },
  }],
  matches: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match',
  }],
  status: {
    type: String,
    enum: ['upcoming', 'open', 'ongoing', 'completed', 'cancelled'],
    default: 'open',
  },
  rules: { type: String, default: '' },
  location: { type: String, default: '' },
}, { timestamps: true });

tournamentSchema.index({ organizer: 1 });
tournamentSchema.index({ status: 1 });
tournamentSchema.index({ startDate: 1 });

module.exports = mongoose.model('Tournament', tournamentSchema);
