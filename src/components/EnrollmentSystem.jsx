// components/EnrollmentSystem.jsx
import React, { useState, useEffect } from 'react';

const EnrollmentSystem = ({ courseId, userId }) => {
  const [enrollments, setEnrollments] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Enroll in course
  const enrollStudent = async (studentId) => {
    try {
      const response = await fetch(`/api/courses/${courseId}/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId })
      });

      if (response.ok) {
        // Send welcome notification
        await sendNotification(studentId, {
          type: 'welcome',
          title: 'Welcome to the course!',
          message: 'You have successfully enrolled in the course.',
          courseId: courseId
        });
      }
    } catch (error) {
      console.error('Enrollment error:', error);
    }
  };

  // Notification system
  const sendNotification = async (userId, notification) => {
    const newNotification = {
      id: Date.now(),
      userId,
      ...notification,
      read: false,
      createdAt: new Date()
    };

    setNotifications(prev => [...prev, newNotification]);
    
    // Save to database
    await fetch('/api/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newNotification)
    });
  };

  return (
    <div className="enrollment-system">
      <div className="enrollment-stats">
        <h3>👥 Enrollment Management</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">{enrollments.length}</div>
            <div className="stat-label">Total Students</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {enrollments.filter(e => e.progress > 0).length}
            </div>
            <div className="stat-label">Active Students</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {enrollments.filter(e => e.progress === 100).length}
            </div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
      </div>

      {/* Students List */}
      <div className="students-list">
        <h4>Enrolled Students</h4>
        {enrollments.map(enrollment => (
          <div key={enrollment._id} className="student-card">
            <div className="student-info">
              <span className="student-name">{enrollment.user.name}</span>
              <span className="enrollment-date">
                Joined: {new Date(enrollment.enrolledAt).toLocaleDateString()}
              </span>
            </div>
            <div className="student-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${enrollment.progress}%` }}
                ></div>
              </div>
              <span className="progress-text">{enrollment.progress}%</span>
            </div>
            <button
              onClick={() => sendNotification(enrollment.user._id, {
                type: 'message',
                title: 'New content available!',
                message: 'Check out the new lesson we added to the course.'
              })}
              className="notify-btn"
            >
              Send Notification
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EnrollmentSystem;