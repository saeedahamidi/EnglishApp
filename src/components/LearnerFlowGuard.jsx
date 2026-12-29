import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LearnerFlowGuard = ({ children }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const checkFlowStatus = () => {
      if (!user?.id) return;
      
      const userId = user.id;
      const questionsCompleted = localStorage.getItem(`user_${userId}_questions_completed`);
      const goalsCompleted = localStorage.getItem(`user_${userId}_goals_completed`);
      const flowCompleted = localStorage.getItem(`user_${userId}_flow_completed`);
      const currentPath = window.location.pathname;
      
      // لیست صفحاتی که در flow مجازند
      const flowPages = ['/learner/questions', '/learner/goals', '/learner/recommended-courses'];
      const isFlowPage = flowPages.includes(currentPath);
      
      // اگر در صفحه flow هستیم، بررسی نکن
      if (isFlowPage) return;
      
      // اگر سوالات تکمیل نشده، به سوالات هدایت شود
      if (!questionsCompleted) {
        navigate('/learner/questions');
        return;
      }
      
      // اگر اهداف تکمیل نشده، به اهداف هدایت شود
      if (!goalsCompleted) {
        navigate('/learner/goals');
        return;
      }
      
      // اگر flow کامل نشده (هنوز recommended-courses نرفته)، به آنجا هدایت شود
      if (!flowCompleted) {
        navigate('/learner/recommended-courses');
        return;
      }
      
      // اگر همه مراحل تکمیل شده‌اند، اجازه بده ادامه دهد
      console.log('✅ Flow completed, allowing access to:', currentPath);
    };
    
    // کمی تاخیر برای اطمینان از بارگذاری user
    const timer = setTimeout(checkFlowStatus, 100);
    return () => clearTimeout(timer);
  }, [user, navigate]);

  return children;
};

export default LearnerFlowGuard;

