const Post = require('../models/postmodel');
const User = require('../models/usermodel');

// GET /api/posts - Get all posts (feed)
exports.getAllPosts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const posts = await Post.find({ isActive: true })
      .populate('author', 'username fullName avatar userType')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .lean();

    // Format posts for frontend
    const userId = req.user?.id || req.query.userId;
    const formattedPosts = posts.map(post => {
      const likesArray = post.likes || [];
      const isLiked = userId && likesArray.some(likeId => 
        likeId?.toString() === userId.toString()
      );
      
      return {
        id: post._id,
        playerName: post.authorName || post.author?.fullName || post.author?.username || 'Unknown',
        message: post.message,
        time: formatTimeAgo(post.createdAt),
        likes: post.likeCount || likesArray.length || 0,
        distance: post.distance || 'Nearby',
        availabilityStatus: post.availabilityStatus,
        authorId: post.author?._id || post.author,
        authorType: post.authorType || post.author?.userType || 'player',
        createdAt: post.createdAt,
        isLiked: isLiked || false,
      };
    });

    res.json({
      success: true,
      posts: formattedPosts,
      page: parseInt(page),
      totalPages: Math.ceil(await Post.countDocuments({ isActive: true }) / limit),
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch posts' });
  }
};

// POST /api/posts - Create a new post
exports.createPost = async (req, res) => {
  try {
    console.log('Received post request:', req.body);
    const { message, availabilityStatus, location } = req.body;
    const userId = req.user?.id || req.body.userId; // Fallback for development

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, error: 'Message is required' });
    }

    // Get user info
    let user;
    if (userId) {
      user = await User.findById(userId);
    } else {
      // Fallback: create post with provided authorName
      user = {
        _id: null,
        username: req.body.authorName || 'User',
        fullName: req.body.authorName || 'User',
        userType: req.body.userType || 'player',
      };
    }

    // Build post object, only include location if it has a value
    const postData = {
      author: user._id || null,
      authorName: user.fullName || user.username || req.body.authorName || 'User',
      authorType: user.userType || req.body.userType || 'player',
      message: message.trim(),
      availabilityStatus: availabilityStatus || 'available',
      distance: req.body.distance || '',
    };
    
    // Only add location if it's provided and not empty (to avoid geospatial index errors)
    if (location && location.trim()) {
      postData.location = location.trim();
    }
    
    const post = new Post(postData);

    await post.save();

    // Populate author if exists
    if (user._id) {
      await post.populate('author', 'username fullName avatar userType');
    }

    res.status(201).json({
      success: true,
      post: {
        id: post._id,
        playerName: post.authorName,
        message: post.message,
        time: 'Just now',
        likes: 0,
        distance: post.distance || 'You',
        availabilityStatus: post.availabilityStatus,
        authorId: post.author?._id || null,
        authorType: post.authorType,
        createdAt: post.createdAt,
      },
    });
  } catch (error) {
    console.error('Error creating post:', error);
    console.error('Error details:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to create post' 
    });
  }
};

// PUT /api/posts/:id/like - Like/Unlike a post
exports.toggleLike = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user?.id || req.body.userId;

    console.log('Like request:', { postId, userId, body: req.body });

    if (!userId) {
      return res.status(401).json({ success: false, error: 'User authentication required' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    const likesArray = post.likes || [];
    const isLiked = likesArray.some(likeId => likeId.toString() === userId.toString());

    if (isLiked) {
      // Unlike - remove user from likes array
      post.likes = likesArray.filter(id => id.toString() !== userId.toString());
      post.likeCount = Math.max(0, post.likes.length);
    } else {
      // Like - only add if not already in array (prevent duplicates)
      if (!likesArray.some(likeId => likeId.toString() === userId.toString())) {
        post.likes.push(userId);
        post.likeCount = post.likes.length;
      }
    }

    await post.save();

    res.json({
      success: true,
      isLiked: !isLiked,
      likeCount: post.likeCount,
    });
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ success: false, error: 'Failed to toggle like' });
  }
};

// DELETE /api/posts/:id - Delete a post
exports.deletePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user?.id || req.body.userId;
    const authorName = req.body.authorName; // Fallback for posts without user ID

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    // Check if user is the author (by ID or by name as fallback)
    const isAuthor = 
      (post.author && userId && post.author.toString() === userId.toString()) ||
      (authorName && post.authorName === authorName);

    if (!isAuthor) {
      return res.status(403).json({ success: false, error: 'Not authorized to delete this post' });
    }

    // Actually delete the post from database
    await Post.findByIdAndDelete(postId);

    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Error deleting post:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to delete post' });
  }
};

// GET /api/posts/user/:userId - Get posts by a specific user
exports.getUserPosts = async (req, res) => {
  try {
    const userId = req.params.userId;
    const posts = await Post.find({ author: userId, isActive: true })
      .populate('author', 'username fullName avatar userType')
      .sort({ createdAt: -1 })
      .lean();

    const formattedPosts = posts.map(post => ({
      id: post._id,
      playerName: post.authorName || post.author?.fullName || post.author?.username || 'Unknown',
      message: post.message,
      time: formatTimeAgo(post.createdAt),
      likes: post.likeCount || post.likes?.length || 0,
      distance: post.distance || 'Nearby',
      availabilityStatus: post.availabilityStatus,
      createdAt: post.createdAt,
    }));

    res.json({ success: true, posts: formattedPosts });
  } catch (error) {
    console.error('Error fetching user posts:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch user posts' });
  }
};

// Helper function to format time ago
function formatTimeAgo(date) {
  const now = new Date();
  const postDate = new Date(date);
  const diffInSeconds = Math.floor((now - postDate) / 1000);

  if (diffInSeconds < 60) {
    return 'Just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  } else {
    return postDate.toLocaleDateString();
  }
}
