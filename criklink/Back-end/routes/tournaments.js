const express = require('express');
const router = express.Router();
const tournamentController = require('../controllers/tournamentController');
const { auth } = require('../middlewares/auth');

router.post('/', tournamentController.createTournament);
router.get('/', tournamentController.getAllTournaments);
router.get('/organizer/my', tournamentController.getMyTournaments);
router.get('/:id', tournamentController.getTournamentById);
router.put('/:id', tournamentController.updateTournament);
router.post('/:id/register', tournamentController.registerTeam);

module.exports = router;
