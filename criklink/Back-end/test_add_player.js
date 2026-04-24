const mongoose = require('mongoose');
const teamService = require('./services/teamService');
const Team = require('./models/Team');

async function test() {
  await mongoose.connect('mongodb://127.0.0.1:27017/criklink', { useNewUrlParser: true, useUnifiedTopology: true });
  const team = await Team.findOne();
  if (!team) {
    console.log("No teams found");
    process.exit(0);
  }
  
  console.log("Found team:", team.name, team._id, "Captain:", team.captain);
  
  try {
    const res = await teamService.addPlayer(team._id.toString(), team.captain.toString(), {
      name: 'TestPlayer',
      role: 'Batsman',
      jerseyNumber: 15
    });
    console.log("Success addPlayer:", res.players.map(p => p.name));
  } catch (err) {
    console.error("Error adding player:", err);
  }
  process.exit(0);
}

test();
