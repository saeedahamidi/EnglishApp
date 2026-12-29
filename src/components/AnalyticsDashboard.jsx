// src/components/AnalyticsDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

const AnalyticsDashboard = () => {
  const { isDark } = useTheme();
  
  const [analytics, setAnalytics] = useState({
    overview: {
      totalCourses: 3,
      totalStudyTime: 45,
      testsTaken: 8,
      averageScore: 78
    },
    progressOverTime: [
      { date: 'Jan 1', progress: 20, average: 25 },
      { date: 'Jan 8', progress: 35, average: 30 },
      { date: 'Jan 15', progress: 50, average: 40 },
      { date: 'Jan 22', progress: 65, average: 45 },
      { date: 'Jan 29', progress: 80, average: 55 }
    ],
    skillDistribution: [
      { name: 'Grammar', value: 85 },
      { name: 'Vocabulary', value: 70 },
      { name: 'Speaking', value: 60 },
      { name: 'Listening', value: 75 },
      { name: 'Writing', value: 65 }
    ],
    testPerformance: [
      { test: 'Week 1', yourScore: 70, averageScore: 65 },
      { test: 'Week 2', yourScore: 75, averageScore: 68 },
      { test: 'Week 3', yourScore: 82, averageScore: 72 },
      { test: 'Week 4', yourScore: 78, averageScore: 70 },
      { test: 'Week 5', yourScore: 85, averageScore: 75 }
    ],
    studyHabits: [
      { day: 'Mon', studyTime: 2, lessonsCompleted: 3 },
      { day: 'Tue', studyTime: 1.5, lessonsCompleted: 2 },
      { day: 'Wed', studyTime: 3, lessonsCompleted: 4 },
      { day: 'Thu', studyTime: 2, lessonsCompleted: 3 },
      { day: 'Fri', studyTime: 1, lessonsCompleted: 2 },
      { day: 'Sat', studyTime: 4, lessonsCompleted: 5 },
      { day: 'Sun', studyTime: 2.5, lessonsCompleted: 3 }
    ],
    recommendations: [
      {
        title: 'Improve Speaking Skills',
        description: 'Practice pronunciation with our speaking exercises'
      },
      {
        title: 'Review Grammar Rules',
        description: 'Focus on past tenses based on your test results'
      },
      {
        title: 'Expand Vocabulary',
        description: 'Learn 10 new words daily to improve comprehension'
      }
    ]
  });

  const [timeRange, setTimeRange] = useState('30days');
  const [loading, setLoading] = useState(false);

  // Simple bar chart component
  const SimpleBarChart = ({ data, color = 'blue' }) => {
    const maxValue = Math.max(...data.map(item => item.value));
    
    return (
      <div className="space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center space-x-3">
            <span className="w-20 text-sm text-gray-600 dark:text-gray-400">{item.name}</span>
            <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
              <div 
                className={`h-3 rounded-full ${
                  color === 'blue' ? 'bg-blue-500' :
                  color === 'green' ? 'bg-green-500' :
                  color === 'purple' ? 'bg-purple-500' : 'bg-orange-500'
                }`}
                style={{ width: `${(item.value / maxValue) * 100}%` }}
              ></div>
            </div>
            <span className="w-8 text-sm font-medium text-gray-900 dark:text-white">
              {item.value}%
            </span>
          </div>
        ))}
      </div>
    );
  };

  // Simple line chart component
  const SimpleLineChart = ({ data }) => {
    return (
      <div className="relative h-48">
        <div className="absolute inset-0 flex items-end space-x-1">
          {data.map((item, index) => (
            <div key={index} className="flex-1 flex flex-col items-center">
              <div className="flex space-x-1 w-full justify-center">
                <div 
                  className="w-2 bg-blue-500 rounded-t"
                  style={{ height: `${(item.progress / 100) * 120}px` }}
                  title={`Your: ${item.progress}%`}
                ></div>
                <div 
                  className="w-2 bg-green-500 rounded-t"
                  style={{ height: `${(item.average / 100) * 120}px` }}
                  title={`Average: ${item.average}%`}
                ></div>
              </div>
              <span className="text-xs text-gray-500 mt-1">{item.date}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">Loading analytics...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                📊 Analytics Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Track your learning progress and performance
              </p>
            </div>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="90days">Last 90 Days</option>
              <option value="1year">Last Year</option>
            </select>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Courses</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {analytics.overview.totalCourses}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400 text-xl">
                📚
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Study Time</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {analytics.overview.totalStudyTime}h
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center text-green-600 dark:text-green-400 text-xl">
                ⏱️
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Tests Taken</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {analytics.overview.testsTaken}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center text-purple-600 dark:text-purple-400 text-xl">
                📝
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Average Score</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {analytics.overview.averageScore}%
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center text-orange-600 dark:text-orange-400 text-xl">
                📈
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Progress Over Time */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Progress Over Time
            </h4>
            <SimpleLineChart data={analytics.progressOverTime} />
            <div className="flex justify-center space-x-4 mt-4 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span className="text-gray-600 dark:text-gray-400">Your Progress</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span className="text-gray-600 dark:text-gray-400">Class Average</span>
              </div>
            </div>
          </div>

          {/* Skill Distribution */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Skill Distribution
            </h4>
            <SimpleBarChart data={analytics.skillDistribution} color="blue" />
          </div>

          {/* Test Performance */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Test Performance
            </h4>
            <div className="space-y-3">
              {analytics.testPerformance.map((test, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400 w-16">{test.test}</span>
                  <div className="flex-1 mx-4">
                    <div className="flex space-x-1">
                      <div 
                        className="h-4 bg-blue-500 rounded-l"
                        style={{ width: `${test.yourScore}%` }}
                        title={`Your Score: ${test.yourScore}%`}
                      ></div>
                      <div 
                        className="h-4 bg-green-500 rounded-r"
                        style={{ width: `${test.averageScore}%` }}
                        title={`Average: ${test.averageScore}%`}
                      ></div>
                    </div>
                  </div>
                  <div className="text-right w-20">
                    <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                      {test.yourScore}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Study Habits */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Weekly Study Habits
            </h4>
            <div className="space-y-3">
              {analytics.studyHabits.map((day, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400 w-12">{day.day}</span>
                  <div className="flex-1 mx-4 space-y-1">
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Study Time</span>
                      <span>{day.studyTime}h</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-orange-500 h-2 rounded-full"
                        style={{ width: `${(day.studyTime / 4) * 100}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Lessons Completed</span>
                      <span>{day.lessonsCompleted}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {analytics.recommendations && (
          <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              💡 Personalized Recommendations
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {analytics.recommendations.map((rec, index) => (
                <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                  <p className="font-medium text-gray-900 dark:text-white">{rec.title}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{rec.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;