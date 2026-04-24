const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const User = require('../models/usermodel');

// Helper: Haversine distance in km
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function deg2rad(deg) { return deg * (Math.PI / 180); }

// ─────────────────────────────────────────────────────────────────────────────
// IMPORTANT: /conversations/:userId MUST come BEFORE /:userId/:otherUserId
// otherwise Express will match "conversations" as the first userId param.
// ─────────────────────────────────────────────────────────────────────────────

// GET /api/messages/conversations/:userId
router.get('/conversations/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }]
    }).sort({ createdAt: -1 });

    const conversationMap = new Map();
    for (const msg of messages) {
      const otherId = msg.sender.toString() === userId
        ? msg.receiver.toString()
        : msg.sender.toString();
      if (!conversationMap.has(otherId)) {
        conversationMap.set(otherId, {
          lastMessage: msg.text,
          updatedAt: msg.createdAt,
          otherUserId: otherId
        });
      }
    }

    const conversations = [];
    for (const [id, data] of conversationMap.entries()) {
      const user = await User.findById(id).select('username fullName avatar userType');
      if (user) {
        conversations.push({
          ...data,
          user: {
            id: user._id,
            username: user.username,
            fullName: user.fullName,
            avatar: user.avatar,
            userType: user.userType,
          }
        });
      }
    }

    conversations.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    res.status(200).json({ success: true, conversations });
  } catch (error) {
    console.error('Fetch conversations error:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

// POST /api/messages — Send a message (with soft 10km restriction)
router.post('/', async (req, res) => {
  try {
    const { senderId, receiverId, text } = req.body;

    if (!senderId || !receiverId || !text) {
      return res.status(400).json({ error: 'Sender, receiver, and text are required' });
    }

    const sender = await User.findById(senderId);
    const receiver = await User.findById(receiverId);

    if (!sender || !receiver) {
      return res.status(404).json({ error: 'Sender or receiver not found' });
    }

    // Only enforce distance when BOTH users have a real (non-default) location
    const hasRealLocation = (u) =>
      u.location && u.location.coordinates &&
      (u.location.coordinates[0] !== 0 || u.location.coordinates[1] !== 0);

    if (hasRealLocation(sender) && hasRealLocation(receiver)) {
      const sc = sender.location.coordinates;
      const rc = receiver.location.coordinates;
      const distance = getDistanceFromLatLonInKm(sc[1], sc[0], rc[1], rc[0]);
      if (distance > 10) {
        return res.status(403).json({
          error: 'User is too far away. You can only chat with players within 10km.',
          distance: Math.round(distance * 10) / 10,
        });
      }
    }

    const message = await Message.create({ sender: senderId, receiver: receiverId, text });
    res.status(201).json({ success: true, message });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// GET /api/messages/:userId/:otherUserId — Chat history (must come AFTER /conversations/:userId)
router.get('/:userId/:otherUserId', async (req, res) => {
  try {
    const { userId, otherUserId } = req.params;
    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherUserId },
        { sender: otherUserId, receiver: userId },
      ],
    }).sort({ createdAt: 1 });
    res.status(200).json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

module.exports = router;
