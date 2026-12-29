// src/utils/enrollmentHelpers.js
export const enrollmentHelpers = {
  
  // Check if user is enrolled in a course
  async checkEnrollment(courseId, userId) {
    try {
      const response = await fetch(
        `https://englishapp-bf4s.onrender.com/api/enrollment/status/${courseId}/${userId}`
      );
      const data = await response.json();
      return data.isEnrolled;
    } catch (error) {
      console.error('Check enrollment error:', error);
      return false;
    }
  },
  
  // Get enrolled courses
  async getEnrolledCourses(userId) {
    try {
      const response = await fetch(
        `https://englishapp-bf4s.onrender.com/api/enrollment/user/${userId}/courses`
      );
      const data = await response.json();
      return data.courses || [];
    } catch (error) {
      console.error('Get enrolled courses error:', error);
      return [];
    }
  },
  
  // Enroll in course
  async enroll(courseId, userId) {
    try {
      const response = await fetch(
        `https://englishapp-bf4s.onrender.com/api/enrollment/${courseId}/enroll`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId })
        }
      );
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Enrollment error:', error);
      throw error;
    }
  }
};