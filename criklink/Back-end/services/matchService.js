const Match = require('../models/Match');

// Create match
const createMatch = async (matchData) => {
  const match = await Match.create(matchData);
  return match;
};

// Get all matches
const getAllMatches = async (filters = {}) => {
  const query = {};
  if (filters.status) query.status = filters.status;
  if (filters.createdBy) query.createdBy = filters.createdBy;
  return await Match.find(query)
    .sort({ date: -1 })
    .lean();
};

// Get match by ID
const getMatchById = async (matchId) => {
  const match = await Match.findById(matchId).lean();
  if (!match) throw { status: 404, message: 'Match not found' };
  return match;
};

// Start match (set toss info, create first innings)
const startMatch = async (matchId, tossData) => {
  const match = await Match.findById(matchId);
  if (!match) throw { status: 404, message: 'Match not found' };
  match.toss = tossData;
  match.status = 'live';
  // Determine batting/bowling order based on toss
  const battingFirst = tossData.decision === 'bat' ? tossData.winner : (tossData.winner === match.team1.name ? match.team2.name : match.team1.name);
  const bowlingFirst = battingFirst === match.team1.name ? match.team2.name : match.team1.name;
  match.innings = [{
    battingTeam: battingFirst,
    bowlingTeam: bowlingFirst,
    totalRuns: 0, totalWickets: 0, totalOvers: 0, totalBalls: 0,
    extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, total: 0 },
    runRate: 0, deliveries: [], batters: [], bowlers: [], fallOfWickets: [],
    isCompleted: false,
  }];
  await match.save();
  return match;
};

// Add delivery (ball-by-ball scoring)
const addDelivery = async (matchId, inningsIndex, deliveryData) => {
  const match = await Match.findById(matchId);
  if (!match) throw { status: 404, message: 'Match not found' };
  if (match.status !== 'live') throw { status: 400, message: 'Match is not live' };
  const innings = match.innings[inningsIndex];
  if (!innings || innings.isCompleted) throw { status: 400, message: 'Innings not found or completed' };

  // Add delivery
  innings.deliveries.push(deliveryData);

  // Calculate total runs for this delivery
  const deliveryRuns = deliveryData.runs + (deliveryData.extras?.runs || 0);
  innings.totalRuns += deliveryRuns;

  // Update extras
  if (deliveryData.extras && deliveryData.extras.type !== 'none') {
    const extType = deliveryData.extras.type;
    if (extType === 'wide') innings.extras.wides += deliveryData.extras.runs;
    else if (extType === 'noball') innings.extras.noBalls += deliveryData.extras.runs;
    else if (extType === 'bye') innings.extras.byes += deliveryData.extras.runs;
    else if (extType === 'legbye') innings.extras.legByes += deliveryData.extras.runs;
    innings.extras.total += deliveryData.extras.runs;
  }

  // Only count legal deliveries for ball count
  const isLegal = !deliveryData.extras || deliveryData.extras.type === 'none' || deliveryData.extras.type === 'bye' || deliveryData.extras.type === 'legbye';
  if (isLegal) {
    innings.totalBalls += 1;
    innings.totalOvers = Math.floor(innings.totalBalls / 6) + (innings.totalBalls % 6) / 10;
  }

  // Update batter stats
  let batter = innings.batters.find(b => b.name === deliveryData.batsman);
  if (!batter) {
    batter = { name: deliveryData.batsman, runs: 0, balls: 0, fours: 0, sixes: 0, isOut: false, dismissal: '', strikeRate: 0 };
    innings.batters.push(batter);
    batter = innings.batters[innings.batters.length - 1];
  }
  if (isLegal) batter.balls += 1;
  batter.runs += deliveryData.runs;
  if (deliveryData.isBoundary) batter.fours += 1;
  if (deliveryData.isSix) batter.sixes += 1;
  batter.strikeRate = batter.balls > 0 ? Math.round((batter.runs / batter.balls) * 100 * 100) / 100 : 0;

  // Update bowler stats
  let bowler = innings.bowlers.find(b => b.name === deliveryData.bowler);
  if (!bowler) {
    bowler = { name: deliveryData.bowler, overs: 0, balls: 0, maidens: 0, runs: 0, wickets: 0, economy: 0 };
    innings.bowlers.push(bowler);
    bowler = innings.bowlers[innings.bowlers.length - 1];
  }
  if (isLegal) bowler.balls += 1;
  bowler.overs = Math.floor(bowler.balls / 6) + (bowler.balls % 6) / 10;
  bowler.runs += deliveryRuns;
  if (deliveryData.isWicket && (!deliveryData.wicket || deliveryData.wicket.type !== 'runout')) bowler.wickets += 1;
  bowler.economy = bowler.balls > 0 ? Math.round((bowler.runs / (bowler.balls / 6)) * 100) / 100 : 0;

  // Handle wicket
  if (deliveryData.isWicket) {
    innings.totalWickets += 1;
    const outPlayer = deliveryData.wicket?.playerOut || deliveryData.batsman;
    let outBatter = innings.batters.find(b => b.name === outPlayer);
    if (!outBatter) {
      outBatter = { name: outPlayer, runs: 0, balls: 0, fours: 0, sixes: 0, isOut: false, dismissal: '', strikeRate: 0 };
      innings.batters.push(outBatter);
      outBatter = innings.batters[innings.batters.length - 1];
    }
    outBatter.isOut = true;
    outBatter.dismissal = formatDismissal(deliveryData);
    innings.fallOfWickets.push({
      wicketNumber: innings.totalWickets,
      playerOut: outPlayer,
      score: `${innings.totalRuns}/${innings.totalWickets}`,
      overs: `${Math.floor(innings.totalBalls / 6)}.${innings.totalBalls % 6}`,
    });
  }

  // Calculate run rate
  innings.runRate = innings.totalBalls > 0 ? Math.round((innings.totalRuns / (innings.totalBalls / 6)) * 100) / 100 : 0;

  // Check if innings is over
  if (innings.totalBalls >= match.oversPerInning * 6 || innings.totalWickets >= 10) {
    innings.isCompleted = true;
    // If first innings, create second innings
    if (inningsIndex === 0) {
      match.innings.push({
        battingTeam: innings.bowlingTeam,
        bowlingTeam: innings.battingTeam,
        totalRuns: 0, totalWickets: 0, totalOvers: 0, totalBalls: 0,
        extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, total: 0 },
        runRate: 0, deliveries: [], batters: [], bowlers: [], fallOfWickets: [],
        isCompleted: false,
      });
    }
  }

  // Check if second innings chased target
  if (inningsIndex === 1) {
    const target = match.innings[0].totalRuns + 1;
    if (innings.totalRuns >= target) {
      innings.isCompleted = true;
      const wicketsLeft = 10 - innings.totalWickets;
      match.result = `${innings.battingTeam} won by ${wicketsLeft} wickets`;
      match.status = 'completed';
    } else if (innings.isCompleted) {
      const runDiff = match.innings[0].totalRuns - innings.totalRuns;
      match.result = `${innings.bowlingTeam} won by ${runDiff} runs`;
      match.status = 'completed';
    }
  }

  await match.save();
  return match;
};

// End innings manually
const endInnings = async (matchId, inningsIndex) => {
  const match = await Match.findById(matchId);
  if (!match) throw { status: 404, message: 'Match not found' };
  const innings = match.innings[inningsIndex];
  if (!innings) throw { status: 400, message: 'Innings not found' };
  innings.isCompleted = true;
  if (inningsIndex === 0) {
    match.innings.push({
      battingTeam: innings.bowlingTeam,
      bowlingTeam: innings.battingTeam,
      totalRuns: 0, totalWickets: 0, totalOvers: 0, totalBalls: 0,
      extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, total: 0 },
      runRate: 0, deliveries: [], batters: [], bowlers: [], fallOfWickets: [],
      isCompleted: false,
    });
  } else {
    const runDiff = match.innings[0].totalRuns - innings.totalRuns;
    if (runDiff > 0) {
      match.result = `${match.innings[0].battingTeam} won by ${runDiff} runs`;
    } else if (runDiff < 0) {
      match.result = `${innings.battingTeam} won by ${10 - innings.totalWickets} wickets`;
    } else {
      match.result = 'Match tied';
    }
    match.status = 'completed';
  }
  await match.save();
  return match;
};

// End match
const endMatch = async (matchId, result, playerOfMatch) => {
  const match = await Match.findById(matchId);
  if (!match) throw { status: 404, message: 'Match not found' };
  match.status = 'completed';
  if (result) match.result = result;
  if (playerOfMatch) match.playerOfMatch = playerOfMatch;
  await match.save();
  return match;
};

// Helper: format dismissal string
function formatDismissal(delivery) {
  if (!delivery.isWicket) return '';
  const w = delivery.wicket || {};
  switch (w.type) {
    case 'bowled': return `b ${delivery.bowler}`;
    case 'caught': return `c ${w.fielder || '?'} b ${delivery.bowler}`;
    case 'lbw': return `lbw b ${delivery.bowler}`;
    case 'runout': return `run out (${w.fielder || '?'})`;
    case 'stumped': return `st ${w.fielder || '?'} b ${delivery.bowler}`;
    case 'hitwicket': return `hit wicket b ${delivery.bowler}`;
    case 'retired': return 'retired';
    default: return 'out';
  }
}

module.exports = { createMatch, getAllMatches, getMatchById, startMatch, addDelivery, endInnings, endMatch };
