const matchService = require('../services/matchService');

// POST /api/matches
exports.createMatch = async (req, res) => {
  try {
    const matchDateStr = req.body.date.split('T')[0];
    const today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    const todayStr = today.toISOString().split('T')[0];
    if (matchDateStr < todayStr) {
      return res.status(400).json({ success: false, error: 'Cannot create a match for a past date' });
    }

    if (!req.body.team1 || !req.body.team2 || !req.body.team1.players || !req.body.team2.players) {
      return res.status(400).json({ success: false, error: 'Both teams must be properly formed' });
    }
    
    if (req.body.team1.players.length < 5 || req.body.team2.players.length < 5) {
      return res.status(400).json({ success: false, error: 'Both teams must have at least 5 players selected' });
    }

    const matchData = { ...req.body, createdBy: req.user?.id || req.body.userId };
    const match = await matchService.createMatch(matchData);
    res.status(201).json({ success: true, match });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message || 'Failed to create match' });
  }
};

// GET /api/matches
exports.getAllMatches = async (req, res) => {
  try {
    const filters = { ...req.query };
    if (req.query.myMatches && req.user) filters.createdBy = req.user.id;
    const matches = await matchService.getAllMatches(filters);
    res.json({ success: true, matches });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch matches' });
  }
};

// GET /api/matches/:id
exports.getMatchById = async (req, res) => {
  try {
    const match = await matchService.getMatchById(req.params.id);
    res.json({ success: true, match });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// POST /api/matches/:id/start
exports.startMatch = async (req, res) => {
  try {
    const match = await matchService.startMatch(req.params.id, req.body.toss);
    res.json({ success: true, match });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// POST /api/matches/:id/delivery
exports.addDelivery = async (req, res) => {
  try {
    const { inningsIndex, delivery } = req.body;
    const match = await matchService.addDelivery(req.params.id, inningsIndex || 0, delivery);
    res.json({ success: true, match });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// POST /api/matches/:id/end-innings
exports.endInnings = async (req, res) => {
  try {
    const match = await matchService.endInnings(req.params.id, req.body.inningsIndex || 0);
    res.json({ success: true, match });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// POST /api/matches/:id/end
exports.endMatch = async (req, res) => {
  try {
    const match = await matchService.endMatch(req.params.id, req.body.result, req.body.playerOfMatch);
    res.json({ success: true, match });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};
