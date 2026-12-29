

import React, { useState, useEffect } from 'react';
import { MagnifyingGlassIcon, PlayCircleIcon, PlusCircleIcon, TrashIcon, BookmarkIcon } from '@heroicons/react/24/outline';
import CourseSelectorModal from './CourseSelectorModal';

const YouTubeManager = ({ onVideosAdded, initialVideos = [] }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [addedVideos, setAddedVideos] = useState(initialVideos);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [activeTab, setActiveTab] = useState('search');
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [pendingVideo, setPendingVideo] = useState(null);
  const [userId, setUserId] = useState(null);

  const BASE_URL = "https://englishapp-bf4s.onrender.com";

  // Get userId from localStorage
  useEffect(() => {
    const id = localStorage.getItem('userId');
    setUserId(id);
  }, []);

  useEffect(() => {
    if (initialVideos.length > 0) {
      setAddedVideos(initialVideos);
    }
  }, [initialVideos]);

  const [searchFilters, setSearchFilters] = useState({
    category: '',
    level: '',
    duration: '',
    maxResults: 20
  });

  const searchVideos = async () => {
    if (!searchQuery.trim()) {
      setError('Please enter a search query');
      return;
    }

    setLoading(true);
    setError('');
    setSearchResults([]);
    
    try {
      console.log('🔍 Searching educational videos:', searchQuery);
      
      const response = await fetch(`${BASE_URL}/api/youtube/search-english`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          query: searchQuery.trim(),
          maxResults: searchFilters.maxResults,
          category: searchFilters.category,
          level: searchFilters.level
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setSearchResults(data.results);
        setSuccessMessage(`✅ Found ${data.results.length} educational videos`);
        
        if (data.results.length === 0) {
          await loadRecommendedVideos();
        }
      } else {
        throw new Error(data.message || 'Search failed');
      }
      
    } catch (err) {
      console.error('Search error:', err);
      setError('Error searching videos. Please try again.');
      await loadRecommendedVideos();
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendedVideos = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/youtube/recommended`);
      const data = await response.json();
      
      if (data.success) {
        setSearchResults(data.videos);
        setSuccessMessage('🎯 Here are some recommended English learning videos');
      }
    } catch (error) {
      console.error('Error loading recommended videos:', error);
    }
  };

  const SearchFilters = () => (
    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 mb-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Category
          </label>
          <select
            value={searchFilters.category}
            onChange={(e) => setSearchFilters(prev => ({...prev, category: e.target.value}))}
            className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-600 dark:text-white"
          >
            <option value="">All Categories</option>
            <option value="grammar">Grammar</option>
            <option value="vocabulary">Vocabulary</option>
            <option value="speaking">Speaking</option>
            <option value="listening">Listening</option>
            <option value="writing">Writing</option>
            <option value="pronunciation">Pronunciation</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Level
          </label>
          <select
            value={searchFilters.level}
            onChange={(e) => setSearchFilters(prev => ({...prev, level: e.target.value}))}
            className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-600 dark:text-white"
          >
            <option value="">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Results
          </label>
          <select
            value={searchFilters.maxResults}
            onChange={(e) => setSearchFilters(prev => ({...prev, maxResults: parseInt(e.target.value)}))}
            className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-600 dark:text-white"
          >
            <option value="12">12 Videos</option>
            <option value="20">20 Videos</option>
            <option value="30">30 Videos</option>
            <option value="50">50 Videos</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            &nbsp;
          </label>
          <button
            onClick={() => {
              setSearchFilters({
                category: '',
                level: '',
                duration: '',
                maxResults: 20
              });
              setSearchQuery('');
              setSearchResults([]);
            }}
            className="w-full p-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      </div>
    </div>
  );

  // Save video to selected course
  const saveVideoToCourse = async (courseId) => {
    if (!pendingVideo || !courseId) return;

    setLoading(true);
    try {
      const videoData = {
        id: `video_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: pendingVideo.title,
        youtubeUrl: pendingVideo.url,
        duration: pendingVideo.duration,
        channel: pendingVideo.channel,
        thumbnail: pendingVideo.thumbnail,
        description: pendingVideo.description,
        addedAt: new Date().toLocaleString(),
        views: pendingVideo.viewCount
      };

      // First get current course data
      const getCourseResponse = await fetch(`${BASE_URL}/api/courses/${courseId}`);
      const courseData = await getCourseResponse.json();
      const course = courseData.course || courseData;

      // Get existing youtubeUrls
      const existingUrls = course.youtubeUrls || [];
      const newUrls = [...existingUrls, pendingVideo.url];

      // Update course with new video
      const updateResponse = await fetch(`${BASE_URL}/api/courses/${courseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          youtubeUrls: newUrls
        })
      });

      if (updateResponse.ok) {
        const updatedVideos = [...addedVideos, videoData];
        setAddedVideos(updatedVideos);
        setSuccessMessage(`✅ "${pendingVideo.title}" added to course successfully!`);
        setError('');
        
        if (onVideosAdded) {
          onVideosAdded(updatedVideos);
        }
      } else {
        throw new Error('Failed to save video to course');
      }
    } catch (err) {
      console.error('Error saving video:', err);
      setError('Failed to save video to course. Please try again.');
    } finally {
      setLoading(false);
      setPendingVideo(null);
    }
  };

  const addVideoToCourse = (video) => {
    setPendingVideo(video);
    setShowCourseModal(true);
  };

  const removeVideo = (videoId) => {
    const updatedVideos = addedVideos.filter(video => video.id !== videoId);
    setAddedVideos(updatedVideos);
    setSuccessMessage('Video removed from course');

    if (onVideosAdded) {
      onVideosAdded(updatedVideos);
    }
  };

  const clearAllVideos = () => {
    setAddedVideos([]);
    setSuccessMessage('All videos removed');
    
    if (onVideosAdded) {
      onVideosAdded([]);
    }
  };

  const getEmbedUrl = (url) => {
    const videoId = extractVideoId(url);
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  };

  const extractVideoId = (url) => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/,
      /youtube\.com\/embed\/([^?]+)/,
      /youtube\.com\/v\/([^?]+)/
    ];
    
    for (let pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    return null;
  };

  const suggestedSearches = [
    'English Grammar',
    'Vocabulary Building',
    'Speaking Practice',
    'Listening Comprehension',
    'Business English',
    'IELTS Preparation'
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-pink-600 p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <PlayCircleIcon className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">🎬 YouTube Video Manager</h2>
              <p className="text-red-100 opacity-90">Add educational English videos to your course</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
              {addedVideos.length} videos
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8 px-6">
          {[
            { id: 'search', label: 'Search Videos', icon: '🔍' },
            { id: 'manage', label: 'Manage Videos', icon: '📋' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-red-500 text-red-600 dark:text-red-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Messages */}
      {error && (
        <div className="mx-6 mt-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <div className="flex items-center">
            <span className="text-lg mr-2">❌</span>
            <p>{error}</p>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="mx-6 mt-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          <div className="flex items-center">
            <span className="text-lg mr-2">✅</span>
            <p>{successMessage}</p>
          </div>
        </div>
      )}

      <div className="p-6">
        {/* Search Tab */}
        {activeTab === 'search' && (
          <div className="space-y-6">
            <SearchFilters />
            
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6">
              <div className="flex space-x-4">
                <div className="flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for English educational videos (grammar, vocabulary, conversation, etc.)"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:bg-gray-600 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    onKeyPress={(e) => e.key === 'Enter' && searchVideos()}
                  />
                </div>
                <button
                  onClick={searchVideos}
                  disabled={loading}
                  className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors flex items-center space-x-2"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <MagnifyingGlassIcon className="h-4 w-4" />
                  )}
                  <span>Search</span>
                </button>
              </div>

              <div className="mt-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Suggested searches:</p>
                <div className="flex flex-wrap gap-2">
                  {suggestedSearches.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setSearchQuery(suggestion);
                        setTimeout(searchVideos, 100);
                      }}
                      className="px-3 py-1 bg-white dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-full text-sm border border-gray-300 dark:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {searchResults.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Search Results ({searchResults.length} videos)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {searchResults.map((video, index) => (
                    <div
                      key={video.id || index}
                      className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
                    >
                      <div className="relative">
                        <img
                          src={video.thumbnail}
                          alt={video.title}
                          className="w-full h-40 object-cover"
                        />
                        <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs">
                          {video.duration}
                        </div>
                      </div>
                      
                      <div className="p-4">
                        <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 line-clamp-2">
                          {video.title}
                        </h4>
                        
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                          {video.channel}
                        </p>
                        
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
                          <span>{video.views}</span>
                          <span>{video.duration}</span>
                        </div>

                        <button
                          onClick={() => addVideoToCourse(video)}
                          className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2 text-sm"
                        >
                          <PlusCircleIcon className="h-4 w-4" />
                          <span>Add to Course</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {searchResults.length === 0 && searchQuery && !loading && (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <div className="text-6xl mb-4">🔍</div>
                <p className="text-lg">No videos found for "{searchQuery}"</p>
                <p className="text-sm mt-2">Try changing your search terms or use the suggestions</p>
              </div>
            )}
          </div>
        )}

        {/* Manage Videos Tab */}
        {activeTab === 'manage' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Added Videos ({addedVideos.length})
              </h3>
              
              {addedVideos.length > 0 && (
                <button
                  onClick={clearAllVideos}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2 text-sm"
                >
                  <TrashIcon className="h-4 w-4" />
                  <span>Clear All</span>
                </button>
              )}
            </div>

            {addedVideos.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                <div className="text-6xl mb-4">🎬</div>
                <p className="text-gray-600 dark:text-gray-400 text-lg">No videos added yet</p>
                <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">
                  Go to the search tab to find educational videos and add them to your courses
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {addedVideos.map((video) => (
                  <div
                    key={video.id}
                    className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex space-x-4">
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        className="w-24 h-16 object-cover rounded-lg flex-shrink-0"
                      />
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-1 line-clamp-1">
                          {video.title}
                        </h4>
                        
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                          {video.channel} • {video.duration}
                        </p>
                        
                        <p className="text-xs text-gray-500 dark:text-gray-500">
                          Added: {video.addedAt}
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <a
                          href={video.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          title="Watch on YouTube"
                        >
                          <PlayCircleIcon className="h-4 w-4" />
                        </a>
                        
                        <button
                          onClick={() => removeVideo(video.id)}
                          className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                          title="Remove video"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Video preview */}
            {addedVideos.length > 0 && (
              <div className="mt-8">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Video Previews
                </h4>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {addedVideos.slice(0, 2).map((video) => {
                    const embedUrl = getEmbedUrl(video.youtubeUrl);
                    return embedUrl ? (
                      <div key={video.id} className="bg-black rounded-xl overflow-hidden">
                        <iframe
                          src={embedUrl}
                          title={video.title}
                          className="w-full h-64"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        ></iframe>
                        <div className="p-4">
                          <h5 className="font-semibold text-white text-sm mb-2 line-clamp-2">
                            {video.title}
                          </h5>
                          <p className="text-xs text-gray-400">{video.channel}</p>
                        </div>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer info */}
      <div className="bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-600 p-4">
        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center justify-center space-x-6">
            <div className="flex items-center space-x-2">
              <BookmarkIcon className="h-4 w-4" />
              <span>High-quality educational videos</span>
            </div>
            <div className="flex items-center space-x-2">
              <PlayCircleIcon className="h-4 w-4" />
              <span>Playable in course</span>
            </div>
            <div className="flex items-center space-x-2">
              <PlusCircleIcon className="h-4 w-4" />
              <span>Easy to add to course</span>
            </div>
          </div>
        </div>
      </div>

      {/* Course Selector Modal */}
      <CourseSelectorModal
        isOpen={showCourseModal}
        onClose={() => {
          setShowCourseModal(false);
          setPendingVideo(null);
        }}
        onSelectCourse={saveVideoToCourse}
        userId={userId}
      />
    </div>
  );
};

export default YouTubeManager;














