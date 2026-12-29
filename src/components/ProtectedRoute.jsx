// src/components/ProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';

const ProtectedRoute = ({ children, role = null, requireAuth = true }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [flowStatus, setFlowStatus] = useState(null);
  const [checkingFlow, setCheckingFlow] = useState(false);

  // Fetch flow status from database
  useEffect(() => {
    const fetchFlowStatus = async () => {
      if (!user?.id) return;
      
      try {
        setCheckingFlow(true);
        const response = await fetch(`https://englishapp-bf4s.onrender.com/api/learner-flow/${user.id}/flow-status`);
        const data = await response.json();
        
        if (data.success) {
          setFlowStatus(data.flowStatus || {
            questionsCompleted: false,
            goalsCompleted: false,
            recommendationsViewed: false
          });
        } else {
          console.warn('⚠️ Could not fetch flow status:', data.message);
          // Fallback to localStorage
          const userId = user.id;
          setFlowStatus({
            questionsCompleted: !!localStorage.getItem(`user_${userId}_questions_completed`),
            goalsCompleted: !!localStorage.getItem(`user_${userId}_goals_completed`),
            recommendationsViewed: false
          });
        }
      } catch (error) {
        console.error('❌ Error fetching flow status:', error);
        // Fallback
        const userId = user.id;
        setFlowStatus({
          questionsCompleted: !!localStorage.getItem(`user_${userId}_questions_completed`),
          goalsCompleted: !!localStorage.getItem(`user_${userId}_goals_completed`),
          recommendationsViewed: false
        });
      } finally {
        setCheckingFlow(false);
      }
    };

    if (user?.role === 'learner') {
      fetchFlowStatus();
    }
  }, [user]);

  if (loading || checkingFlow) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // For routes that should NOT be accessible when logged in
  if (!requireAuth && user) {
    return <Navigate to="/start" replace />;
  }

  // For routes that require authentication
  if (requireAuth && !user) {
    return <Navigate to="/login" replace />;
  }

  // Check role if specified
  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  // ========== LEARNER FLOW LOGIC ==========
  if (user?.role === 'learner') {
    // Always allow access to flow pages
    if (
      location.pathname === '/learner/questions' ||
      location.pathname === '/learner/goals' ||
      location.pathname === '/learner/recommended-courses'
    ) {
      return children;
    }

    // Check flow status from database (if available) or localStorage (fallback)
    const userId = user.id;
    const dbQuestionsCompleted = flowStatus?.questionsCompleted;
    const dbGoalsCompleted = flowStatus?.goalsCompleted;
    
    // Fallback to localStorage if database check failed
    const localStorageQuestions = localStorage.getItem(`user_${userId}_questions_completed`);
    const localStorageGoals = localStorage.getItem(`user_${userId}_goals_completed`);
    
    const questionsCompleted = dbQuestionsCompleted ?? !!localStorageQuestions;
    const goalsCompleted = dbGoalsCompleted ?? !!localStorageGoals;

    console.log('🔍 Flow check:', {
      path: location.pathname,
      dbStatus: flowStatus,
      localStorage: {
        questions: localStorageQuestions,
        goals: localStorageGoals
      },
      final: {
        questionsCompleted,
        goalsCompleted
      }
    });

    // If questions not completed, redirect to questions
    if (!questionsCompleted) {
      console.log('❌ Questions not completed, redirecting to /learner/questions');
      return <Navigate to="/learner/questions" replace />;
    }

    // If goals not completed, redirect to goals
    if (!goalsCompleted) {
      console.log('❌ Goals not completed, redirecting to /learner/goals');
      return <Navigate to="/learner/goals" replace />;
    }

    // If both completed, allow access
    console.log('✅ Flow completed, allowing access to:', location.pathname);
  }

  return children;
};

export const LearnerRoute = ({ children }) => {
  return <ProtectedRoute role="learner">{children}</ProtectedRoute>;
};

export const CreatorRoute = ({ children }) => {
  return <ProtectedRoute role="creator">{children}</ProtectedRoute>;
};

export default ProtectedRoute;
