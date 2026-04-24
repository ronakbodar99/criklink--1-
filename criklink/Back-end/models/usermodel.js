const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  // Basic Info
  username:  { type: String, required: true, unique: true, trim: true },
  email:     { type: String, required: true, unique: true, trim: true, lowercase: true },
  password:  { type: String, required: true, minlength: 6, select: false },

  // Profile
  fullName:  { type: String, default: '' },
  avatar:    { type: String, default: '' },
  bio:       { type: String, default: '' },
  phone:     { type: String, required: true, trim: true },
  userType:  { type: String, enum: ['player', 'groundOwner'], default: 'player' },
  
  // Ground Owner specific fields
  groundName:     { type: String, default: '' },
  groundLocation: { type: String, default: '' },

  // Geospatial Location
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }, // [longitude, latitude]
  },

  // Stats
  stats: {
    matchesPlayed:  { type: Number, default: 0 },
    matchesWon:     { type: Number, default: 0 },
    matchesLost:    { type: Number, default: 0 },
    runsScored:     { type: Number, default: 0 },
    wicketsTaken:   { type: Number, default: 0 },
    highestScore:   { type: Number, default: 0 },
    bestBowling:    { type: String, default: '0/0' },
    battingAverage: { type: Number, default: 0 },
    bowlingAverage: { type: Number, default: 0 },
  },

  // Recent Matches
  recentMatches: [
    {
      team1:       { type: String, required: true },
      team2:       { type: String, required: true },
      result:      { type: String, enum: ['Won', 'Lost', 'Draw', 'No Result'], required: true },
      score:       { type: String, required: true },
      date:        { type: Date,   required: true },
      role:        { type: String, enum: ['Batsman', 'Bowler', 'All-rounder', 'Wicketkeeper'], required: true },
      performance: { type: String, required: true },
    }
  ],

  // Teams
  teams: [
    {
      name:    { type: String, required: true },
      role:    { type: String, enum: ['Captain', 'Vice-Captain', 'Player'], default: 'Player' },
      members: { type: Number, default: 0 },
    }
  ],

}, { timestamps: true });

// Add spatial index for distance calculations
userSchema.index({ location: '2dsphere' });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return;
  }
    try {
    // Hash the password before saving
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
   
    } catch (err) {
    return err;
  } 
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};


module.exports = mongoose.model('User', userSchema);
