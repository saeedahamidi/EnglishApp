const mongoose = require('mongoose');

// CommunityPost Schema
const communityPostSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  authorId: { type: String, required: true },
  authorName: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['general', 'question', 'discussion', 'announcement', 'help'],
    default: 'general'
  },
  tags: [{ type: String }],
  likes: [{ type: String }],
  likesCount: { type: Number, default: 0 },
  comments: [{
    content: { type: String, required: true },
    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }],
  views: { type: Number, default: 0 },
  isPinned: { type: Boolean, default: false },
  isClosed: { type: Boolean, default: false }
}, {
  timestamps: true
});

// CommunityTopic Schema
const communityTopicSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String },
  postCount: { type: Number, default: 0 },
  lastActivity: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Export models
module.exports.CommunityPost = mongoose.model('CommunityPost', communityPostSchema);
module.exports.CommunityTopic = mongoose.model('CommunityTopic', communityTopicSchema);