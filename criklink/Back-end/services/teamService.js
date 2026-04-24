const Team = require('../models/Team');

// Create team
const createTeam = async (teamData) => {
  const existingTeam = await Team.findOne({ name: teamData.name });
  if (existingTeam) throw { status: 409, message: 'Team name already taken' };
  const team = await Team.create({
    ...teamData,
    players: [{
      user: teamData.captain,
      name: teamData.captainName || 'Captain',
      role: teamData.captainRole || 'Batsman',
    }],
  });
  return team;
};

// Get all teams
const getAllTeams = async () => {
  return await Team.find({ isActive: true })
    .populate('captain', 'username fullName')
    .sort({ createdAt: -1 })
    .lean();
};

// Get team by ID
const getTeamById = async (teamId) => {
  const team = await Team.findById(teamId)
    .populate('captain', 'username fullName phone')
    .populate('players.user', 'username fullName')
    .lean();
  if (!team) throw { status: 404, message: 'Team not found' };
  return team;
};

// Get teams by user (user is captain or player)
const getUserTeams = async (userId) => {
  return await Team.find({
    $or: [{ captain: userId }, { 'players.user': userId }],
    isActive: true,
  })
    .populate('captain', 'username fullName')
    .lean();
};

// Add player to team
const addPlayer = async (teamId, captainId, playerData) => {
  const team = await Team.findOne({ _id: teamId, captain: captainId });
  if (!team) throw { status: 403, message: 'Only the captain can add players' };
  if (team.players.length >= 30) throw { status: 400, message: 'Squad is full (maximum 30 players)' };
  const alreadyInTeam = team.players.some(p => p.name.toLowerCase() === playerData.name.toLowerCase());
  if (alreadyInTeam) throw { status: 409, message: 'Player already in team' };
  
  // Try to link a registered user by name
  const User = require('../models/usermodel');
  const userObj = await User.findOne({
    $or: [
      { fullName: { $regex: new RegExp(`^${playerData.name}$`, 'i') } },
      { username: { $regex: new RegExp(`^${playerData.name}$`, 'i') } }
    ]
  });
  
  if (userObj) {
    playerData.user = userObj._id;
  }

  team.players.push(playerData);
  await team.save();
  return team;
};

// Remove player from team
const removePlayer = async (teamId, captainId, playerName) => {
  const team = await Team.findOne({ _id: teamId, captain: captainId });
  if (!team) throw { status: 403, message: 'Only the captain can remove players' };
  team.players = team.players.filter(p => p.name !== playerName);
  await team.save();
  return team;
};

// Update team
const updateTeam = async (teamId, captainId, updateData) => {
  const team = await Team.findOne({ _id: teamId, captain: captainId });
  if (!team) throw { status: 403, message: 'Only the captain can update team' };
  if (updateData.name) team.name = updateData.name;
  if (updateData.logo) team.logo = updateData.logo;
  await team.save();
  return team;
};

// Delete team
const deleteTeam = async (teamId, captainId) => {
  const team = await Team.findOne({ _id: teamId });
  if (!team) throw { status: 404, message: 'Team not found' };
  if (team.captain.toString() !== captainId.toString()) throw { status: 403, message: 'Only captain can delete the team' };
  await Team.findByIdAndDelete(teamId);
  return true;
};

// Update captain
const updateCaptain = async (teamId, currentCaptainId, newCaptainId) => {
  const team = await Team.findOne({ _id: teamId });
  if (!team) throw { status: 404, message: 'Team not found' };
  if (team.captain.toString() !== currentCaptainId.toString()) throw { status: 403, message: 'Only current captain can change captain' };
  
  // Try to find if the new captain is a player in the team
  let isPlayer = team.players.some(p => p.user && p.user.toString() === newCaptainId.toString());
  
  if (!isPlayer) {
    // Fallback: If player isn't formally linked by user ID yet (added before the patch), try to find them and link them now
    const User = require('../models/usermodel');
    const newCapUser = await User.findById(newCaptainId);
    if (!newCapUser) throw { status: 404, message: 'Target user account not found' };
    
    // Check if any player in the squad matches the target user's name but isn't linked yet
    const unlinkedPlayerIndex = team.players.findIndex(p => !p.user && (
      p.name.toLowerCase() === newCapUser.fullName.toLowerCase() || 
      p.name.toLowerCase() === newCapUser.username.toLowerCase()
    ));

    if (unlinkedPlayerIndex >= 0) {
      team.players[unlinkedPlayerIndex].user = newCaptainId;
      isPlayer = true;
    }
  }

  if (!isPlayer) throw { status: 400, message: 'New captain must be a registered player in the team (Names must match exactly)' };
  
  team.captain = newCaptainId;
  await team.save();
  return team;
};

module.exports = { createTeam, getAllTeams, getTeamById, getUserTeams, addPlayer, removePlayer, updateTeam, deleteTeam, updateCaptain };
