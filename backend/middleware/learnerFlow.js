// src/utils/learnerFlow.js
export const learnerFlow = {
  // بررسی وضعیت سوالات کاربر
  checkQuestionStatus(userId) {
    const questionStatus = localStorage.getItem(`questionStatus_${userId}`);
    return questionStatus ? JSON.parse(questionStatus) : null;
  },

  // ذخیره وضعیت سوالات
  saveQuestionStatus(userId, status) {
    localStorage.setItem(`questionStatus_${userId}`, JSON.stringify(status));
  },

  // بررسی مرحله بعدی برای کاربر
  getNextStep(userId) {
    const status = this.checkQuestionStatus(userId);
    
    if (!status) {
      return '/learner/questions';
    }
    
    if (status.answeredQuestions && !status.completedGoals) {
      return '/learner/goals';
    }
    
    if (status.completedGoals) {
      return '/learner/dashboard';
    }
    
    return '/learner/questions';
  },

  // علامت‌گذاری تکمیل سوالات
  markQuestionsCompleted(userId) {
    const status = this.checkQuestionStatus(userId) || {};
    status.answeredQuestions = true;
    this.saveQuestionStatus(userId, status);
    localStorage.setItem(`user_${userId}_questions_completed`, 'true');
  },

  // علامت‌گذاری تکمیل اهداف
  markGoalsCompleted(userId) {
    const status = this.checkQuestionStatus(userId) || {};
    status.completedGoals = true;
    this.saveQuestionStatus(userId, status);
    localStorage.setItem(`user_${userId}_goals_completed`, 'true');
  },

  // ریست وضعیت
  resetFlow(userId) {
    localStorage.removeItem(`questionStatus_${userId}`);
    localStorage.removeItem(`user_${userId}_questions_completed`);
    localStorage.removeItem(`user_${userId}_goals_completed`);
  }
};