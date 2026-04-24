const Tournament = require('../models/Tournament');
const Team = require('../models/Team');

// Create tournament
const createTournament = async (tournamentData) => {
  const tournament = await Tournament.create(tournamentData);
  return tournament;
};

// Get all tournaments
const getAllTournaments = async (filters = {}) => {
  const query = {};
  if (filters.status) query.status = filters.status;
  return await Tournament.find(query)
    .populate('organizer', 'username fullName')
    .populate('ground', 'name location')
    .populate('teams.team', 'name')
    .sort({ startDate: -1 })
    .lean();
};

// Get tournament by ID
const getTournamentById = async (tournamentId) => {
  const tournament = await Tournament.findById(tournamentId)
    .populate('organizer', 'username fullName phone')
    .populate('ground', 'name location pricePerHour')
    .populate('teams.team', 'name captain players')
    .populate('matches')
    .lean();
  if (!tournament) throw { status: 404, message: 'Tournament not found' };
  return tournament;
};

// Get tournaments by organizer
const getOrganizerTournaments = async (organizerId) => {
  return await Tournament.find({ organizer: organizerId })
    .populate('teams.team', 'name')
    .sort({ startDate: -1 })
    .lean();
};

// Register team for tournament
const registerTeam = async (tournamentId, teamId) => {
  const tournament = await Tournament.findById(tournamentId);
  if (!tournament) throw { status: 404, message: 'Tournament not found' };
  if (tournament.status !== 'open') throw { status: 400, message: 'Tournament registration is closed' };
  if (tournament.teams.length >= tournament.maxTeams) throw { status: 400, message: 'Tournament is full' };
  const alreadyRegistered = tournament.teams.some(t => t.team && t.team.toString() === teamId);
  if (alreadyRegistered) throw { status: 409, message: 'Team already registered' };
  const team = await Team.findById(teamId);
  if (!team) throw { status: 404, message: 'Team not found' };
  tournament.teams.push({ team: teamId, teamName: team.name });
  if (tournament.teams.length >= tournament.maxTeams) tournament.status = 'ongoing';
  await tournament.save();
  return tournament;
};

// Update tournament
const updateTournament = async (tournamentId, organizerId, updateData) => {
  const tournament = await Tournament.findOne({ _id: tournamentId, organizer: organizerId });
  if (!tournament) throw { status: 403, message: 'Not authorized to update this tournament' };
  Object.assign(tournament, updateData);
  await tournament.save();
  return tournament;
};

module.exports = { createTournament, getAllTournaments, getTournamentById, getOrganizerTournaments, registerTeam, updateTournament };
