const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  overNumber: { type: Number, required: true },
  ballNumber: { type: Number, required: true },
  batsman: { type: String, required: true },
  bowler: { type: String, required: true },
  runs: { type: Number, default: 0 },
  extras: {
    type: { type: String, enum: ['none', 'wide', 'noball', 'bye', 'legbye'], default: 'none' },
    runs: { type: Number, default: 0 },
  },
  isWicket: { type: Boolean, default: false },
  wicket: {
    type: { type: String, enum: ['bowled', 'caught', 'lbw', 'runout', 'stumped', 'hitwicket', 'retired', ''], default: '' },
    fielder: { type: String, default: '' },
    playerOut: { type: String, default: '' },
  },
  isBoundary: { type: Boolean, default: false },
  isSix: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now },
}, { _id: false });

const batterStatSchema = new mongoose.Schema({
  name: { type: String, required: true },
  runs: { type: Number, default: 0 },
  balls: { type: Number, default: 0 },
  fours: { type: Number, default: 0 },
  sixes: { type: Number, default: 0 },
  isOut: { type: Boolean, default: false },
  dismissal: { type: String, default: '' },
  strikeRate: { type: Number, default: 0 },
}, { _id: false });

const bowlerStatSchema = new mongoose.Schema({
  name: { type: String, required: true },
  overs: { type: Number, default: 0 },
  balls: { type: Number, default: 0 },
  maidens: { type: Number, default: 0 },
  runs: { type: Number, default: 0 },
  wickets: { type: Number, default: 0 },
  economy: { type: Number, default: 0 },
}, { _id: false });

const inningsSchema = new mongoose.Schema({
  battingTeam: { type: String, required: true },
  bowlingTeam: { type: String, required: true },
  totalRuns: { type: Number, default: 0 },
  totalWickets: { type: Number, default: 0 },
  totalOvers: { type: Number, default: 0 },
  totalBalls: { type: Number, default: 0 },
  extras: {
    wides: { type: Number, default: 0 },
    noBalls: { type: Number, default: 0 },
    byes: { type: Number, default: 0 },
    legByes: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
  },
  runRate: { type: Number, default: 0 },
  deliveries: [deliverySchema],
  batters: [batterStatSchema],
  bowlers: [bowlerStatSchema],
  fallOfWickets: [{
    wicketNumber: Number,
    playerOut: String,
    score: String,
    overs: String,
  }],
  isCompleted: { type: Boolean, default: false },
});

const matchSchema = new mongoose.Schema({
  team1: {
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null },
    name: { type: String, required: true },
    players: [{ type: String }],
  },
  team2: {
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null },
    name: { type: String, required: true },
    players: [{ type: String }],
  },
  tournament: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tournament',
    default: null,
  },
  venue: { type: String, default: '' },
  date: { type: Date, required: true },
  oversPerInning: { type: Number, default: 20 },
  matchFormat: { type: String, default: 'T20' },
  toss: {
    winner: { type: String, default: '' },
    decision: { type: String, enum: ['bat', 'bowl', ''], default: '' },
  },
  innings: [inningsSchema],
  status: {
    type: String,
    enum: ['upcoming', 'live', 'completed', 'abandoned'],
    default: 'upcoming',
  },
  result: { type: String, default: '' },
  playerOfMatch: { type: String, default: '' },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true });

matchSchema.index({ status: 1 });
matchSchema.index({ createdBy: 1 });
matchSchema.index({ tournament: 1 });
matchSchema.index({ date: -1 });

module.exports = mongoose.model('Match', matchSchema);
