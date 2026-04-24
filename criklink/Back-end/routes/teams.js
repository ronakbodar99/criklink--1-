const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teamController');
const { auth } = require('../middlewares/auth');

router.post('/', teamController.createTeam);
router.get('/', teamController.getAllTeams);
router.get('/my/teams', teamController.getMyTeams);
router.get('/:id', teamController.getTeamById);
router.put('/:id', teamController.updateTeam);
router.post('/:id/players', teamController.addPlayer);
router.delete('/:id/players/:playerName', teamController.removePlayer);
router.delete('/:id', teamController.deleteTeam);
router.put('/:id/captain', teamController.updateCaptain);

module.exports = router;
