// src/components/CommunityForum.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BASE_URL = "https://englishapp-bf4s.onrender.com";

const CommunityForum = ({ courseId }) => {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState({ title: '', content: '' });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchPosts();
  }, [courseId]);

  const fetchPosts = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/courses/${courseId}/forum`);
      setPosts(res.data.posts);
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  const createPost = async () => {
    if (!newPost.title.trim() || !newPost.content.trim()) return;

    setLoading(true);
    try {
      await axios.post(`${BASE_URL}/api/courses/${courseId}/forum`, newPost);
      setNewPost({ title: '', content: '' });
      fetchPosts();
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setLoading(false);
    }
  };

  const addComment = async (postId, comment) => {
    try {
      await axios.post(`${BASE_URL}/api/forum/${postId}/comments`, { comment });
      fetchPosts();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const likePost = async (postId) => {
    try {
      await axios.post(`${BASE_URL}/api/forum/${postId}/like`);
      fetchPosts();
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
          💬 Course Community
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Discuss with fellow students and instructors
        </p>
      </div>

      {/* Create Post */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <input
          type="text"
          placeholder="Post title..."
          value={newPost.title}
          onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg mb-3 dark:bg-gray-700 dark:text-white"
        />
        <textarea
          placeholder="What would you like to discuss?"
          value={newPost.content}
          onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg mb-3 dark:bg-gray-700 dark:text-white"
        />
        <button
          onClick={createPost}
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Posting...' : 'Create Post'}
        </button>
      </div>

      {/* Posts List */}
      <div className="p-6">
        <div className="flex space-x-4 mb-6">
          {['all', 'questions', 'discussions', 'announcements'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg capitalize ${
                activeTab === tab
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="space-y-6">
          {posts.filter(post => 
            activeTab === 'all' || post.type === activeTab
          ).map(post => (
            <div key={post._id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    {post.title}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    By {post.author.name} • {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded">
                  {post.type}
                </span>
              </div>

              <p className="text-gray-700 dark:text-gray-300 mb-4">
                {post.content}
              </p>

              <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                <button
                  onClick={() => likePost(post._id)}
                  className="flex items-center space-x-1 hover:text-blue-600"
                >
                  <span>👍</span>
                  <span>{post.likes} likes</span>
                </button>
                <span>{post.comments.length} comments</span>
              </div>

              {/* Comments */}
              <div className="mt-4 space-y-3">
                {post.comments.map(comment => (
                  <div key={comment._id} className="bg-gray-50 dark:bg-gray-700 rounded p-3">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {comment.author.name}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 mt-1">
                      {comment.content}
                    </p>
                  </div>
                ))}

                {/* Add Comment */}
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Add a comment..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && e.target.value.trim()) {
                        addComment(post._id, e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-600 dark:text-white"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CommunityForum;