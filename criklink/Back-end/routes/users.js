const express = require('express');
const usercontroller = require('../controllers/usercontroller');
const router = express.Router();

router.post('/register', usercontroller.register);
router.post('/login', usercontroller.login);
router.post('/logout', usercontroller.logout);
router.get('/profile/:id', usercontroller.getProfile);
router.put('/profile/:id', usercontroller.updateProfile);
router.put('/location', usercontroller.updateLocation);
router.get('/nearby', usercontroller.getNearbyPlayers);

module.exports = router;