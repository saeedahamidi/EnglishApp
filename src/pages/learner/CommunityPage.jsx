// src/pages/learner/CommunityPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const CommunityPage = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [topics, setTopics] = useState([]);
  const [activeUsers, setActiveUsers] = useState([]);
  const [newPost, setNewPost] = useState({ title: '', content: '', category: 'general' });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // all, questions, discussions, announcements

  useEffect(() => {
    fetchCommunityData();
  }, []);

  const fetchCommunityData = async () => {
    try {
      setLoading(true);
      const [postsRes, topicsRes, usersRes] = await Promise.all([
        fetch('https://englishapp-bf4s.onrender.com/api/community/posts'),
        fetch('https://englishapp-bf4s.onrender.com/api/community/topics'),
        fetch('https://englishapp-bf4s.onrender.com/api/community/active-users')
      ]);

      const postsData = await postsRes.json();
      const topicsData = await topicsRes.json();
      const usersData = await usersRes.json();

      if (postsData.success) setPosts(postsData.posts || []);
      if (topicsData.success) setTopics(topicsData.topics || []);
      if (usersData.success) setActiveUsers(usersData.users || []);
    } catch (error) {
      console.error('Error fetching community data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!newPost.title.trim() || !newPost.content.trim()) {
      alert('Please fill in all fields');
      return;
    }

    try {
      const response = await fetch('https://englishapp-bf4s.onrender.com/api/community/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newPost,
          authorId: user.id,
          authorName: user.name
        })
      });

      const data = await response.json();
      if (data.success) {
        setPosts([data.post, ...posts]);
        setNewPost({ title: '', content: '', category: 'general' });
        alert('Post created successfully!');
      }
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Failed to create post');
    }
  };

  const handleLike = async (postId) => {
    try {
      await fetch(`https://englishapp-bf4s.onrender.com/api/community/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      
      // Update local state
      setPosts(posts.map(post => 
        post._id === postId 
          ? { ...post, likes: [...(post.likes || []), user.id], likesCount: (post.likesCount || 0) + 1 }
          : post
      ));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleComment = async (postId, commentText) => {
    if (!commentText.trim()) return;

    try {
      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/community/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: commentText,
          authorId: user.id,
          authorName: user.name
        })
      });

      const data = await response.json();
      if (data.success) {
        setPosts(posts.map(post => 
          post._id === postId 
            ? { ...post, comments: [...(post.comments || []), data.comment] }
            : post
        ));
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const filteredPosts = posts.filter(post => {
    if (activeTab === 'all') return true;
    return post.category === activeTab;
  });

  const getCategoryColor = (category) => {
    switch (category) {
      case 'question': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'discussion': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'announcement': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'help': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading community...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">💬 Learning Community</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Connect with fellow learners, ask questions, and share knowledge
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Column - Community Stats and Topics */}
          <div className="lg:col-span-1 space-y-6">
            {/* Community Stats */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">Community Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Total Members</span>
                  <span className="font-bold text-gray-900 dark:text-white">1,247</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Active Now</span>
                  <span className="font-bold text-green-600 dark:text-green-400">42</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Posts Today</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">18</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Questions Answered</span>
                  <span className="font-bold text-purple-600 dark:text-purple-400">156</span>
                </div>
              </div>
            </div>

            {/* Popular Topics */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">🔥 Popular Topics</h3>
              <div className="space-y-2">
                {topics.map((topic, index) => (
                  <Link
                    key={index}
                    to={`/community/topic/${topic.slug}`}
                    className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <span className="font-medium text-gray-900 dark:text-white">{topic.name}</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{topic.count}</span>
                  </Link>
                ))}
              </div>
              <button className="w-full mt-4 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
                View All Topics
              </button>
            </div>

            {/* Active Users */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">👥 Active Users</h3>
              <div className="space-y-3">
                {activeUsers.map((activeUser, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                      {activeUser.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-white">{activeUser.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{activeUser.role}</p>
                    </div>
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Posts and Create Post */}
          <div className="lg:col-span-3">
            {/* Create Post */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm mb-6">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">Create a New Post</h3>
              <form onSubmit={handlePostSubmit}>
                <input
                  type="text"
                  placeholder="Post Title"
                  value={newPost.title}
                  onChange={(e) => setNewPost({...newPost, title: e.target.value})}
                  className="w-full px-4 py-3 mb-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:text-white"
                  required
                />
                
                <textarea
                  placeholder="What would you like to discuss?"
                  value={newPost.content}
                  onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                  rows={4}
                  className="w-full px-4 py-3 mb-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:text-white"
                  required
                />
                
                <div className="flex justify-between items-center">
                  <div className="flex space-x-2">
                    {['general', 'question', 'discussion', 'announcement', 'help'].map((category) => (
                      <label key={category} className="flex items-center space-x-1">
                        <input
                          type="radio"
                          name="category"
                          value={category}
                          checked={newPost.category === category}
                          onChange={(e) => setNewPost({...newPost, category: e.target.value})}
                          className="text-blue-600"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                          {category}
                        </span>
                      </label>
                    ))}
                  </div>
                  
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Post
                  </button>
                </div>
              </form>
            </div>

            {/* Post Filters */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 mb-6 shadow-sm">
              <div className="flex space-x-2">
                {['all', 'question', 'discussion', 'announcement', 'help'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                      activeTab === tab
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {tab === 'all' ? 'All Posts' : tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Posts List */}
            <div className="space-y-6">
              {filteredPosts.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
                  <div className="text-6xl mb-4">💬</div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    No posts found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Be the first to start a discussion in this category!
                  </p>
                </div>
              ) : (
                filteredPosts.map((post) => (
                  <div key={post._id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                    {/* Post Header */}
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                            {post.authorName?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white">{post.authorName}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {new Date(post.createdAt).toLocaleDateString()} • {post.readTime || '2 min read'}
                            </p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(post.category)}`}>
                          {post.category}
                        </span>
                      </div>
                      
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                        {post.title}
                      </h3>
                      
                      <p className="text-gray-700 dark:text-gray-300">
                        {post.content}
                      </p>
                    </div>

                    {/* Post Actions */}
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <button
                            onClick={() => handleLike(post._id)}
                            className={`flex items-center space-x-1 px-3 py-1 rounded-lg transition-colors ${
                              post.likes?.includes(user.id)
                                ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400'
                                : 'bg-gray-100 text-gray-600 dark:bg-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-500'
                            }`}
                          >
                            <span>👍</span>
                            <span>{post.likesCount || 0}</span>
                          </button>
                          
                          <button className="flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-600 dark:bg-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-500 transition-colors">
                            <span>💬</span>
                            <span>{post.comments?.length || 0}</span>
                          </button>
                          
                          <button className="flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-600 dark:bg-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-500 transition-colors">
                            <span>📤</span>
                            <span>Share</span>
                          </button>
                        </div>
                        
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                          Join Discussion
                        </button>
                      </div>

                      {/* Comments Section */}
                      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                        <div className="space-y-3">
                          {post.comments?.slice(0, 2).map((comment, index) => (
                            <div key={index} className="flex items-start space-x-3">
                              <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center text-xs font-bold">
                                {comment.authorName?.charAt(0) || 'U'}
                              </div>
                              <div className="flex-1 bg-gray-100 dark:bg-gray-600 rounded-lg p-3">
                                <div className="flex justify-between mb-1">
                                  <span className="font-medium text-gray-900 dark:text-white">{comment.authorName}</span>
                                  <span className="text-xs text-gray-500 dark:text-gray-400">
                                    {new Date(comment.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                                <p className="text-gray-700 dark:text-gray-300 text-sm">{comment.content}</p>
                              </div>
                            </div>
                          ))}
                          
                          {/* Add Comment */}
                          <div className="flex space-x-2">
                            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                              {user?.name?.charAt(0) || 'U'}
                            </div>
                            <div className="flex-1">
                              <input
                                type="text"
                                placeholder="Add a comment..."
                                onKeyPress={(e) => {
                                  if (e.key === 'Enter' && e.target.value.trim()) {
                                    handleComment(post._id, e.target.value);
                                    e.target.value = '';
                                  }
                                }}
                                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white text-sm"
                              />
                            </div>
                          </div>
                          
                          {post.comments?.length > 2 && (
                            <button className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
                              View {post.comments.length - 2} more comments
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunityPage;