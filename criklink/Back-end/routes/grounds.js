const express = require('express');
const router = express.Router();
const groundController = require('../controllers/groundController');
const { auth, optionalAuth } = require('../middlewares/auth');

// Public routes
router.get('/', groundController.getAllGrounds);
router.get('/:id', groundController.getGroundById);

// Protected routes
router.post('/', auth, groundController.createGround);
router.put('/:id', auth, groundController.updateGround);
router.get('/owner/my', auth, groundController.getMyGrounds);
router.post('/:id/review', groundController.addReview);

module.exports = router;
