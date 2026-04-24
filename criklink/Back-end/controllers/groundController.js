const groundService = require('../services/groundService');

// POST /api/grounds
exports.createGround = async (req, res) => {
  try {
    const groundData = { ...req.body, owner: req.user.id };
    const ground = await groundService.createGround(groundData);
    res.status(201).json({ success: true, ground });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message || 'Failed to create ground' });
  }
};

// GET /api/grounds
exports.getAllGrounds = async (req, res) => {
  try {
    const grounds = await groundService.getAllGrounds(req.query);
    res.json({ success: true, grounds });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch grounds' });
  }
};

// GET /api/grounds/:id
exports.getGroundById = async (req, res) => {
  try {
    const ground = await groundService.getGroundById(req.params.id);
    res.json({ success: true, ground });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// GET /api/grounds/owner/my
exports.getMyGrounds = async (req, res) => {
  try {
    const grounds = await groundService.getGroundsByOwner(req.user.id);
    res.json({ success: true, grounds });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch grounds' });
  }
};

// PUT /api/grounds/:id
exports.updateGround = async (req, res) => {
  try {
    const ground = await groundService.updateGround(req.params.id, req.user.id, req.body);
    res.json({ success: true, ground });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// POST /api/grounds/:id/review
exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const userId = req.user?.id || req.body.userId;
    const userName = req.user?.username || req.body.userName || 'User';
    const ground = await groundService.addReview(req.params.id, userId, userName, rating, comment);
    res.json({ success: true, ground });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};
