import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RoleBasedRouter = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  // در RoleBasedRouter.jsx
useEffect(() => {
  if (!loading && user) {
    console.log('🎭 User role detected:', user.role);
    
    if (user.role === 'learner') {
      // بررسی وضعیت flow از دیتابیس
      const checkFlowStatus = async () => {
        try {
          const response = await fetch(`https://englishapp-bf4s.onrender.com/api/learner-flow/${user.id}/flow-status`);
          const data = await response.json();
          
          if (data.success) {
            const { questionsCompleted, goalsCompleted } = data.flowStatus;
            
            // Fallback to localStorage if database returns null/undefined
            const finalQuestionsCompleted = questionsCompleted ?? 
              !!localStorage.getItem(`user_${user.id}_questions_completed`);
            const finalGoalsCompleted = goalsCompleted ?? 
              !!localStorage.getItem(`user_${user.id}_goals_completed`);
            
            console.log('🔍 Flow status check:', {
              db: { questionsCompleted, goalsCompleted },
              localStorage: {
                questions: localStorage.getItem(`user_${user.id}_questions_completed`),
                goals: localStorage.getItem(`user_${user.id}_goals_completed`)
              },
              final: { finalQuestionsCompleted, finalGoalsCompleted }
            });
            
            if (!finalQuestionsCompleted) {
              console.log('➡️ Redirecting to questions (not completed)');
              navigate('/learner/questions');
            } else if (!finalGoalsCompleted) {
              console.log('➡️ Redirecting to goals (questions completed)');
              navigate('/learner/goals');
            } else {
              console.log('➡️ Flow completed, redirecting to recommended courses');
              navigate('/learner/recommended-courses');
            }
          } else {
            // اگر خطا داد، از localStorage چک کن
            console.log('⚠️ Database check failed, using localStorage');
            const questionsCompleted = localStorage.getItem(`user_${user.id}_questions_completed`);
            const goalsCompleted = localStorage.getItem(`user_${user.id}_goals_completed`);
            
            if (!questionsCompleted) {
              navigate('/learner/questions');
            } else if (!goalsCompleted) {
              navigate('/learner/goals');
            } else {
              navigate('/learner/recommended-courses');
            }
          }
        } catch (error) {
          console.error('❌ Error checking flow status:', error);
          // Fallback to localStorage
          const questionsCompleted = localStorage.getItem(`user_${user.id}_questions_completed`);
          const goalsCompleted = localStorage.getItem(`user_${user.id}_goals_completed`);
          
          if (!questionsCompleted) {
            navigate('/learner/questions');
          } else if (!goalsCompleted) {
            navigate('/learner/goals');
          } else {
            navigate('/learner/recommended-courses');
          }
        }
      };
      
      checkFlowStatus();
    } else if (user.role === 'creator') {
      navigate('/instructor-dashboard');
    }
  }
}, [user, loading, navigate]);


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return null;
};

export default RoleBasedRouter;


