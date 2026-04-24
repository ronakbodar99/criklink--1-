const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');
const { auth } = require('../middlewares/auth');

router.post('/', matchController.createMatch);
router.get('/', matchController.getAllMatches);
router.get('/:id', matchController.getMatchById);
router.post('/:id/start', matchController.startMatch);
router.post('/:id/delivery', matchController.addDelivery);
router.post('/:id/end-innings', matchController.endInnings);
router.post('/:id/end', matchController.endMatch);

module.exports = router;
