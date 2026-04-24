const tournamentService = require('../services/tournamentService');

// POST /api/tournaments
exports.createTournament = async (req, res) => {
  try {
    const tournamentData = { ...req.body, organizer: req.user?.id || req.body.organizerId };
    const tournament = await tournamentService.createTournament(tournamentData);
    res.status(201).json({ success: true, tournament });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message || 'Failed to create tournament' });
  }
};

// GET /api/tournaments
exports.getAllTournaments = async (req, res) => {
  try {
    const tournaments = await tournamentService.getAllTournaments(req.query);
    res.json({ success: true, tournaments });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch tournaments' });
  }
};

// GET /api/tournaments/:id
exports.getTournamentById = async (req, res) => {
  try {
    const tournament = await tournamentService.getTournamentById(req.params.id);
    res.json({ success: true, tournament });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// GET /api/tournaments/organizer/my
exports.getMyTournaments = async (req, res) => {
  try {
    const tournaments = await tournamentService.getOrganizerTournaments(req.user?.id || req.query.organizerId);
    res.json({ success: true, tournaments });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch tournaments' });
  }
};

// POST /api/tournaments/:id/register
exports.registerTeam = async (req, res) => {
  try {
    const tournament = await tournamentService.registerTeam(req.params.id, req.body.teamId);
    res.json({ success: true, tournament });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};

// PUT /api/tournaments/:id
exports.updateTournament = async (req, res) => {
  try {
    const tournament = await tournamentService.updateTournament(req.params.id, req.user?.id || req.body.organizerId, req.body);
    res.json({ success: true, tournament });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
};
