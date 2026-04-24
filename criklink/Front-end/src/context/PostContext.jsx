import React, { createContext, useContext, useState, useEffect } from 'react';
import { postAPI } from '../services/api';

const PostContext = createContext();

export const usePosts = () => {
  const context = useContext(PostContext);
  if (!context) {
    // Return fallback functions instead of throwing error
    return {
      posts: [],
      loading: false,
      fetchPosts: async () => {},
      handleLike: async () => {},
      handleDelete: async () => false,
      addPost: () => {},
      refreshPosts: () => {},
    };
  }
  return context;
};

export const PostProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async (pageNum = 1, append = false) => {
    try {
      if (!append) {
        setLoading(true);
      }
      const response = await postAPI.getAllPosts(pageNum, 20);
      console.log('Fetch posts response:', response);
      if (response.success) {
        const newPosts = response.posts || [];
        if (append) {
          setPosts((prevPosts) => [...prevPosts, ...newPosts]);
        } else {
          setPosts(newPosts);
        }
      } else {
        console.error('Failed to fetch posts:', response.error);
        if (!append) setPosts([]);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
      if (!append) setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId) => {
    try {
      const response = await postAPI.toggleLike(postId);
      if (response.success) {
        setPosts((prevPosts) =>
          prevPosts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  likes: response.likeCount,
                  isLiked: !post.isLiked,
                }
              : post
          )
        );
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      alert('Failed to like post. Please try again.');
    }
  };

  const handleDelete = async (postId) => {
    try {
      const userName = localStorage.getItem('userName') || 'User';
      const userId = localStorage.getItem('userId') || null;
      
      const response = await postAPI.deletePost(postId, {
        authorName: userName,
        userId: userId,
      });
      
      if (response.success) {
        setPosts((prevPosts) => prevPosts.filter((post) => post.id !== postId));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting post:', error);
      return false;
    }
  };

  const addPost = (newPost) => {
    setPosts((prevPosts) => [newPost, ...prevPosts]);
  };

  const refreshPosts = () => {
    fetchPosts(1, false);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const value = {
    posts,
    loading,
    fetchPosts,
    handleLike,
    handleDelete,
    addPost,
    refreshPosts,
  };

  return <PostContext.Provider value={value}>{children}</PostContext.Provider>;
};

export default PostContext;
