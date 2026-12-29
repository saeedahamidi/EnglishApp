// src/pages/learner/ProgressPage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const ProgressPage = () => {
  const { user } = useAuth();
  const [progressData, setProgressData] = useState(null);
  const [timeRange, setTimeRange] = useState('week'); // week, month, year, all
  const [activeChart, setActiveChart] = useState('overall'); // overall, skills, courses
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProgressData();
  }, [timeRange]);

  // Replace mock data with real API call
const fetchProgressData = async () => {
  try {
    const userId = localStorage.getItem('userId');
    const response = await fetch(`https://englishapp-bf4s.onrender.com/api/progress/user/${userId}?range=${timeRange}`);
    const data = await response.json();
    
    if (data.success) {
      setProgressData(data.progress);
    }
  } catch (error) {
    console.error('Error fetching progress data:', error);
  }
};


  const getTimeRangeLabel = () => {
    switch (timeRange) {
      case 'week': return 'This Week';
      case 'month': return 'This Month';
      case 'year': return 'This Year';
      case 'all': return 'All Time';
      default: return 'This Week';
    }
  };

  const calculateSkillLevel = (score) => {
    if (score >= 90) return { level: 'Expert', color: 'text-green-600 dark:text-green-400' };
    if (score >= 75) return { level: 'Advanced', color: 'text-blue-600 dark:text-blue-400' };
    if (score >= 60) return { level: 'Intermediate', color: 'text-yellow-600 dark:text-yellow-400' };
    return { level: 'Beginner', color: 'text-gray-600 dark:text-gray-400' };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading your progress data...</p>
        </div>
      </div>
    );
  }

  // Mock data if API doesn't return
  const mockProgress = {
    overallProgress: 65,
    studyTime: {
      total: 1250,
      dailyAverage: 45,
      streak: 12
    },
    skills: [
      { name: 'Grammar', score: 78, improvement: 12 },
      { name: 'Vocabulary', score: 65, improvement: 8 },
      { name: 'Speaking', score: 55, improvement: 15 },
      { name: 'Listening', score: 82, improvement: 5 },
      { name: 'Writing', score: 70, improvement: 10 }
    ],
    courses: [
      { title: 'English Grammar Mastery', progress: 85, lastActivity: '2 days ago' },
      { title: 'Business English', progress: 60, lastActivity: '1 day ago' },
      { title: 'Conversation Practice', progress: 45, lastActivity: '3 days ago' }
    ],
    achievements: [
      { title: '7 Day Streak', description: 'Studied for 7 consecutive days', icon: '🔥' },
      { title: 'Grammar Pro', description: 'Scored 90%+ on grammar tests', icon: '🏆' },
      { title: 'Vocabulary Builder', description: 'Learned 100+ new words', icon: '📖' }
    ],
    weeklyActivity: [
      { day: 'Mon', studyTime: 45, lessons: 3 },
      { day: 'Tue', studyTime: 30, lessons: 2 },
      { day: 'Wed', studyTime: 60, lessons: 4 },
      { day: 'Thu', studyTime: 40, lessons: 3 },
      { day: 'Fri', studyTime: 35, lessons: 2 },
      { day: 'Sat', studyTime: 90, lessons: 6 },
      { day: 'Sun', studyTime: 50, lessons: 4 }
    ]
  };

  const data = progressData || mockProgress;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">📊 Learning Progress</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Track your improvement and achievements
              </p>
            </div>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
              <option value="all">All Time</option>
            </select>
          </div>
        </div>

        {/* Overall Progress Card */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold mb-2">Overall Learning Progress</h2>
              <p className="text-blue-100">You're making great progress! Keep it up!</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">{data.overallProgress}%</div>
              <p className="text-blue-200 text-sm">Completion Rate</p>
            </div>
          </div>
          
          <div className="mt-6">
            <div className="flex justify-between text-sm mb-1">
              <span>Progress</span>
              <span>{data.overallProgress}%</span>
            </div>
            <div className="w-full bg-blue-500/30 rounded-full h-3">
              <div 
                className="bg-white h-3 rounded-full transition-all duration-300"
                style={{ width: `${data.overallProgress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Study Time</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Math.floor(data.studyTime.total / 60)}h {data.studyTime.total % 60}m
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 dark:text-blue-400">⏱️</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Daily average: {data.studyTime.dailyAverage} minutes
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Current Streak</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{data.studyTime.streak} days</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                <span className="text-orange-600 dark:text-orange-400">🔥</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Keep studying daily to maintain your streak!
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Average Score</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Math.round(data.skills.reduce((sum, skill) => sum + skill.score, 0) / data.skills.length)}%
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                <span className="text-green-600 dark:text-green-400">📈</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Across all tests and assignments
            </p>
          </div>
        </div>

        {/* Charts and Graphs Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Skills Progress */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Skills Progress</h3>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Score out of 100%
              </div>
            </div>
            
            <div className="space-y-4">
              {data.skills.map((skill, index) => {
                const skillLevel = calculateSkillLevel(skill.score);
                return (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-900 dark:text-white">{skill.name}</span>
                      <div className="flex items-center space-x-2">
                        <span className={`font-bold ${skillLevel.color}`}>{skill.score}%</span>
                        {skill.improvement > 0 && (
                          <span className="text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 px-2 py-1 rounded-full">
                            ↑ {skill.improvement}%
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                        style={{ width: `${skill.score}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>Level: {skillLevel.level}</span>
                      <span>Improvement: {skill.improvement}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weekly Activity */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Weekly Activity</h3>
            
            <div className="space-y-4">
              {data.weeklyActivity.map((day, index) => (
                <div key={index} className="flex items-center space-x-4">
                  <span className="w-12 text-sm text-gray-600 dark:text-gray-400">{day.day}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                      <span>Study Time</span>
                      <span>{day.studyTime} min</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full bg-gradient-to-r from-green-500 to-blue-500"
                        style={{ width: `${(day.studyTime / 120) * 100}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <span>Lessons Completed</span>
                      <span>{day.lessons}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Total this week:</span>
                <div className="text-right">
                  <p className="font-bold text-gray-900 dark:text-white">
                    {data.weeklyActivity.reduce((sum, day) => sum + day.studyTime, 0)} min
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {data.weeklyActivity.reduce((sum, day) => sum + day.lessons, 0)} lessons completed
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Courses Progress */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm mt-8">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Courses Progress</h3>
          
          <div className="space-y-4">
            {data.courses.map((course, index) => (
              <div key={index} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-1">{course.title}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Last activity: {course.lastActivity}
                  </p>
                </div>
                
                <div className="w-32 mr-4">
                  <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
                    <span>Progress</span>
                    <span>{course.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        course.progress >= 80 ? 'bg-green-500' :
                        course.progress >= 50 ? 'bg-yellow-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${course.progress}%` }}
                    ></div>
                  </div>
                </div>
                
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                  Continue
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm mt-8">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">🏆 Achievements</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.achievements.map((achievement, index) => (
              <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-lg flex items-center justify-center text-2xl">
                    {achievement.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white">{achievement.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{achievement.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Next achievement:</p>
                <p className="font-medium text-gray-900 dark:text-white">30 Day Streak (18 days to go)</p>
              </div>
              <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm">
                View All Achievements
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressPage;