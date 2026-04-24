const express = require('express');
const router = express.Router();
const postcontroller = require('../controllers/postcontroller');

// Get all posts (feed)
router.get('/', postcontroller.getAllPosts);

// Create a new post
router.post('/', postcontroller.createPost);

// Get posts by a specific user
router.get('/user/:userId', postcontroller.getUserPosts);

// Like/Unlike a post
router.put('/:id/like', postcontroller.toggleLike);

// Delete a post
router.delete('/:id', postcontroller.deletePost);

module.exports = router;
