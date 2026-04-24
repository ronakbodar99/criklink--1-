const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  captain: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  viceCaptain: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  players: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true },
    role: {
      type: String,
      enum: ['Batsman', 'Bowler', 'All-rounder', 'Wicketkeeper'],
      default: 'Batsman',
    },
    jerseyNumber: { type: Number, default: 0 },
    joinedAt: { type: Date, default: Date.now },
  }],
  logo: { type: String, default: '' },
  stats: {
    matchesPlayed: { type: Number, default: 0 },
    wins: { type: Number, default: 0 },
    losses: { type: Number, default: 0 },
    draws: { type: Number, default: 0 },
    totalRuns: { type: Number, default: 0 },
    totalWickets: { type: Number, default: 0 },
  },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

teamSchema.index({ captain: 1 });
teamSchema.index({ 'players.user': 1 });

module.exports = mongoose.model('Team', teamSchema);
