const teamService = require('../services/teamService');

// POST /api/teams
exports.createTeam = async (req, res) => {
  try {
    const teamData = {
      ...req.body,
      captain: req.user?.id || req.body.captainId,
      captainName: req.user?.username || req.body.captainName || 'Captain',
    };
    const team = await teamService.createTeam(teamData);
    res.status(201).json({ success: true, team });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message || 'Failed to create team' });
  }
};

// GET /api/teams
exports.getAllTeams = async (req, res) => {
  try {
    const teams = await teamService.getAllTeams();
    res.json({ success: true, teams });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch teams' });
  }
};

// GET /api/teams/:id
exports.getTeamById = async (req, res) => {
  try {
    const team = await teamService.getTeamById(req.params.id);
    res.json({ success: true, team });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// GET /api/teams/my/teams
exports.getMyTeams = async (req, res) => {
  try {
    const userId = req.user?.id || req.query.userId;
    const teams = await teamService.getUserTeams(userId);
    res.json({ success: true, teams });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch teams' });
  }
};

// POST /api/teams/:id/players
exports.addPlayer = async (req, res) => {
  try {
    const team = await teamService.addPlayer(req.params.id, req.user?.id || req.body.captainId, req.body);
    res.json({ success: true, team });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// DELETE /api/teams/:id/players/:playerName
exports.removePlayer = async (req, res) => {
  try {
    const team = await teamService.removePlayer(req.params.id, req.user?.id || req.body.captainId, req.params.playerName);
    res.json({ success: true, team });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// PUT /api/teams/:id
exports.updateTeam = async (req, res) => {
  try {
    const team = await teamService.updateTeam(req.params.id, req.user?.id || req.body.captainId, req.body);
    res.json({ success: true, team });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// DELETE /api/teams/:id
exports.deleteTeam = async (req, res) => {
  try {
    await teamService.deleteTeam(req.params.id, req.user?.id || req.body.captainId);
    res.json({ success: true, message: 'Team deleted' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// PUT /api/teams/:id/captain
exports.updateCaptain = async (req, res) => {
  try {
    const team = await teamService.updateCaptain(req.params.id, req.user?.id || req.body.captainId, req.body.newCaptainId);
    res.json({ success: true, team });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};
