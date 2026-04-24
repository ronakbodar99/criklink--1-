const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  // Author information
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false, // Optional for posts created without user ID
  },
  authorName: {
    type: String,
    required: true,
  },
  authorType: {
    type: String,
    enum: ['player', 'groundOwner'],
    default: 'player',
  },

  // Post content
  message: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500,
  },

  // Availability status
  availabilityStatus: {
    type: String,
    enum: ['available', 'looking', 'busy', 'practice'],
    default: 'available',
  },

  // Location (optional) - text description, not geospatial
  location: {
    type: String,
    default: undefined, // Don't set default to empty string to avoid geospatial index issues
  },
  distance: {
    type: String,
    default: '',
  },

  // Engagement metrics
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  likeCount: {
    type: Number,
    default: 0,
  },

  // Comments (for future enhancement)
  comments: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    authorName: String,
    message: String,
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],
  commentCount: {
    type: Number,
    default: 0,
  },

  // Post metadata
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

// Index for efficient queries
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ availabilityStatus: 1 });

module.exports = mongoose.model('Post', postSchema);
