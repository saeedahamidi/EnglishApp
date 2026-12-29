const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { CommunityPost, CommunityTopic } = require('../models/Community');

// Get all posts with filters
router.get('/posts', async (req, res) => {
  try {
    const { category, sort = 'newest', limit = 20, page = 1 } = req.query;
    
    let query = {};
    if (category && category !== 'all') {
      query.category = category;
    }
    
    let sortOption = { createdAt: -1 };
    if (sort === 'popular') {
      sortOption = { likesCount: -1 };
    } else if (sort === 'comments') {
      sortOption = { 'comments.length': -1 };
    }
    
    const posts = await CommunityPost.find(query)
      .sort(sortOption)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    
    const total = await CommunityPost.countDocuments(query);
    
    res.json({
      success: true,
      posts,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit))
    });
    
  } catch (error) {
    console.error('❌ Get posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching posts'
    });
  }
});

// Get single post
router.get('/posts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Increment views
    await CommunityPost.findByIdAndUpdate(id, { $inc: { views: 1 } });
    
    const post = await CommunityPost.findById(id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    res.json({
      success: true,
      post
    });
    
  } catch (error) {
    console.error('❌ Get post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching post'
    });
  }
});

// Create new post
router.post('/posts', async (req, res) => {
  try {
    const { title, content, authorId, authorName, category = 'general', tags = [] } = req.body;
    
    if (!title || !content || !authorId || !authorName) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }
    
    const post = new CommunityPost({
      title,
      content,
      authorId,
      authorName,
      category,
      tags
    });
    
    await post.save();
    
    res.json({
      success: true,
      message: 'Post created successfully',
      post
    });
    
  } catch (error) {
    console.error('❌ Create post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating post'
    });
  }
});

// Like/Unlike post
router.post('/posts/:id/like', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }
    
    const post = await CommunityPost.findById(id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    const alreadyLiked = post.likes.includes(userId);
    
    if (alreadyLiked) {
      // Unlike
      post.likes = post.likes.filter(like => like !== userId);
      post.likesCount = Math.max(0, post.likesCount - 1);
    } else {
      // Like
      post.likes.push(userId);
      post.likesCount += 1;
    }
    
    await post.save();
    
    res.json({
      success: true,
      message: alreadyLiked ? 'Post unliked' : 'Post liked',
      likesCount: post.likesCount,
      isLiked: !alreadyLiked
    });
    
  } catch (error) {
    console.error('❌ Like post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating like'
    });
  }
});

// Add comment
router.post('/posts/:id/comments', async (req, res) => {
  try {
    const { id } = req.params;
    const { content, authorId, authorName } = req.body;
    
    if (!content || !authorId || !authorName) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }
    
    const post = await CommunityPost.findById(id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    const comment = {
      content,
      authorId,
      authorName,
      createdAt: new Date()
    };
    
    post.comments.push(comment);
    await post.save();
    
    res.json({
      success: true,
      message: 'Comment added successfully',
      comment: post.comments[post.comments.length - 1]
    });
    
  } catch (error) {
    console.error('❌ Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding comment'
    });
  }
});

// Get topics
router.get('/topics', async (req, res) => {
  try {
    const topics = await CommunityTopic.find()
      .sort({ postCount: -1 })
      .limit(10);
    
    res.json({
      success: true,
      topics
    });
    
  } catch (error) {
    console.error('❌ Get topics error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching topics'
    });
  }
});

// Create topic
router.post('/topics', async (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Topic name is required'
      });
    }
    
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    
    const existingTopic = await CommunityTopic.findOne({ slug });
    
    if (existingTopic) {
      return res.status(400).json({
        success: false,
        message: 'Topic already exists'
      });
    }
    
    const topic = new CommunityTopic({
      name,
      slug,
      description
    });
    
    await topic.save();
    
    res.json({
      success: true,
      message: 'Topic created successfully',
      topic
    });
    
  } catch (error) {
    console.error('❌ Create topic error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating topic'
    });
  }
});

// Get active users
router.get('/active-users', async (req, res) => {
  try {
    // Get users who posted recently (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    const activePosts = await CommunityPost.find({
      createdAt: { $gte: sevenDaysAgo }
    });
    
    // Count posts per user
    const userActivity = {};
    activePosts.forEach(post => {
      if (!userActivity[post.authorId]) {
        userActivity[post.authorId] = {
          id: post.authorId,
          name: post.authorName,
          postCount: 0,
          lastActivity: post.createdAt
        };
      }
      userActivity[post.authorId].postCount++;
      if (post.createdAt > userActivity[post.authorId].lastActivity) {
        userActivity[post.authorId].lastActivity = post.createdAt;
      }
    });
    
    const activeUsers = Object.values(userActivity)
      .sort((a, b) => b.postCount - a.postCount)
      .slice(0, 10);
    
    res.json({
      success: true,
      users: activeUsers
    });
    
  } catch (error) {
    console.error('❌ Get active users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching active users'
    });
  }
});

// Get user's posts
router.get('/users/:userId/posts', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const posts = await CommunityPost.find({ authorId: userId })
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      posts
    });
    
  } catch (error) {
    console.error('❌ Get user posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user posts'
    });
  }
});

// Update post
router.put('/posts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, category, tags } = req.body;
    const { userId } = req.body; // Assuming you pass user ID to check ownership
    
    const post = await CommunityPost.findById(id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    // Check if user is the author
    if (post.authorId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this post'
      });
    }
    
    post.title = title || post.title;
    post.content = content || post.content;
    post.category = category || post.category;
    post.tags = tags || post.tags;
    
    await post.save();
    
    res.json({
      success: true,
      message: 'Post updated successfully',
      post
    });
    
  } catch (error) {
    console.error('❌ Update post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating post'
    });
  }
});

// Delete post
router.delete('/posts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    
    const post = await CommunityPost.findById(id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    // Check if user is the author
    if (post.authorId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this post'
      });
    }
    
    await post.deleteOne();
    
    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
    
  } catch (error) {
    console.error('❌ Delete post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting post'
    });
  }
});

module.exports = router;