// src/App.js
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ProgressProvider } from './pages/ProgressContext';
import { HistoryProvider } from './pages/HistoryContext';
import { SpeakingProvider } from './context/SpeakingContext';
import { WritingProvider } from './context/WritingContext';
import { GrammarProvider } from './context/GrammarContext';
import { ReadingProvider } from './context/ReadingContext';
import { ListeningProvider } from './context/ListeningContext';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute, { LearnerRoute, CreatorRoute } from './components/ProtectedRoute';
import RoleBasedRouter from './components/RoleBasedRouter';
import LearnerFlowGuard from './components/LearnerFlowGuard';

// Layout imports
import LayoutLearner from './components/layout/LayoutLearner';
import LayoutCreator from './components/layout/LayoutCreator';

// Page imports
import FirstHomePage from './pages/FirstHomePage';
import HomePage from './pages/HomePage';
import RegistrationPage from './pages/RegistrationPage';
import SignUpFormPage from './pages/SignUpFormPage';
import LoginFormPage from './pages/LoginFormPage';
import QuestionsPage from "./pages/QuestionsPage";
import GoalsPage from './pages/GoalsPage';
import EnrollmentsPage from './pages/EnrollmentsPage';
import CreateCoursePage from './pages/CreateCoursePage';
import CourseDetailPage from "./pages/CourseDetailPage";
import EditCoursePage from './pages/EditCoursePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import CoursePage from './pages/CoursePage';
import CertificatesPage from './pages/CertificatePage'
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';

// Learner Pages
import RecommendedCoursesPage from './pages/learner/RecommendedCoursesPage';
import DashboardPage from './pages/learner/DashboardPage';
import MyCoursesPage from './pages/learner/MyCoursesPage';
import BrowseCoursesPage from './pages/learner/BrowseCoursesPage';
import ProgressPage from './pages/learner/ProgressPage';
import CommunityPage from './pages/learner/CommunityPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import PaymentPage from './pages/learner/PaymentPage';

// Component imports
import InstructorDashboard from './components/InstructorDashboard';
import YouTubeManager from './components/YouTubeManager';
import AnalyticsDashboard from './components/AnalyticsDashboard';

import './pages/TailwindStyle/Registration.tailwind.css';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ThemeProvider>
          <HistoryProvider>
            <ProgressProvider>
              <SpeakingProvider> 
                <WritingProvider>
                  <GrammarProvider>
                    <ReadingProvider>
                         <ListeningProvider>
      
                      <BrowserRouter>
                        <Routes>
                          {/* Public routes */}
                          <Route path="/" element={<FirstHomePage />} />
                          
                          {/* Authentication routes */}
                          <Route path="/registration" element={
                            <ProtectedRoute requireAuth={false}>
                              <RegistrationPage />
                            </ProtectedRoute>
                          } />
                          <Route path="/signup" element={
                            <ProtectedRoute requireAuth={false}>
                              <SignUpFormPage />
                            </ProtectedRoute>
                          } />
                          <Route path="/login" element={
                            <ProtectedRoute requireAuth={false}>
                              <LoginFormPage />
                            </ProtectedRoute>
                          } />
                          
                          {/* Role-based routing */}
                          <Route path="/start" element={<RoleBasedRouter />} />

                          {/* ========== LEARNER ROUTES ========== */}
                          <Route path="/learner" element={
                            <LearnerRoute>
                              <LayoutLearner />
                            </LearnerRoute>
                          }>
                            <Route index element={<Navigate to="questions" replace />} />
                            <Route path="questions" element={<QuestionsPage />} />
                            <Route path="goals" element={<GoalsPage />} />

                            <Route path="recommended-courses" element={
                              <LearnerFlowGuard>
                                <RecommendedCoursesPage />
                              </LearnerFlowGuard>
                            } />
                          
                            {/* صفحات اصلی با LearnerFlowGuard */}
                            <Route path="dashboard" element={
                              <LearnerFlowGuard>
                                <DashboardPage />
                              </LearnerFlowGuard>
                            } />
                            <Route path="my-courses" element={
                              <LearnerFlowGuard>
                                <MyCoursesPage />
                              </LearnerFlowGuard>
                            } />
                            <Route path="browse-courses" element={
                              <LearnerFlowGuard>
                                <BrowseCoursesPage />
                              </LearnerFlowGuard>
                            } />
                            <Route path="progress" element={
                              <LearnerFlowGuard>
                                <ProgressPage />
                              </LearnerFlowGuard>
                            } />
                            <Route path="community" element={
                              <LearnerFlowGuard>
                                <CommunityPage />
                              </LearnerFlowGuard>
                            } />
                            <Route path="profile" element={
                              <LearnerFlowGuard>
                                <ProfilePage />
                              </LearnerFlowGuard>
                            } />
                            <Route path="settings" element={
                              <LearnerFlowGuard>
                                <SettingsPage />
                              </LearnerFlowGuard>
                            } />
                            <Route path="payment/:courseId" element={
                              <LearnerFlowGuard>
                                <PaymentPage />
                              </LearnerFlowGuard>
                            } />
                            <Route path="certificates" element={
                              <LearnerFlowGuard>
                                <CertificatesPage />
                              </LearnerFlowGuard>
                            } />
                          </Route>




{/* ========== YOUTUBE MANAGER STANDALONE ROUTE ========== */}
<Route path="/youtube-manager" element={
  <CreatorRoute>
    <LayoutCreator>
      <YouTubeManager />
    </LayoutCreator>
  </CreatorRoute>
} />
                          {/* ========== CREATOR ROUTES ========== */}
                          <Route path="/creator" element={
                            <CreatorRoute>
                              <LayoutCreator />
                            </CreatorRoute>
                          }>
                            <Route index element={<Navigate to="dashboard" replace />} />
                            <Route path="dashboard" element={<InstructorDashboard />} />
                            <Route path="create-course" element={<CreateCoursePage />} />
                            <Route path="edit-course/:id" element={<EditCoursePage />} />
                            <Route path="analytics" element={<AnalyticsDashboard />} />
                            <Route path="profile" element={<ProfilePage />} />
                            <Route path="settings" element={<SettingsPage />} />
                          </Route>

                          {/* ========== DIRECT EDIT ROUTE (FIX FOR EDIT ISSUE) ========== */}
                          <Route path="/direct-edit/:id" element={
                            <CreatorRoute>
                              <LayoutCreator>
                                <EditCoursePage />
                              </LayoutCreator>
                            </CreatorRoute>
                          } />

                          {/* ========== COMMON ROUTES (with shorter URLs) ========== */}
                          <Route path="/home" element={
                            <ProtectedRoute>
                              <HomePage />
                            </ProtectedRoute>
                          } />
                          
                          <Route path="/about" element={<AboutPage />} />
                          
                          <Route path="/contact" element={<ContactPage />} />

                          <Route path="/courses" element={
                            <ProtectedRoute>
                              <LayoutCreator>
                                <CoursePage />
                              </LayoutCreator>
                            </ProtectedRoute>
                          } />

                          <Route path="/course/:id" element={
                            <ProtectedRoute>
                              <CourseDetailPage />
                            </ProtectedRoute>
                          } />
                          
                          <Route path="/enroll" element={
                            <ProtectedRoute>
                              <EnrollmentsPage />
                            </ProtectedRoute>
                          } />

                          {/* ========== SHORT URLS FOR CREATOR ========== */}
                          <Route path="/instructor-dashboard" element={
                            <CreatorRoute>
                              <LayoutCreator>
                                <InstructorDashboard />
                              </LayoutCreator>
                            </CreatorRoute>
                          } />
                          
                          <Route path="/create-course" element={
                            <CreatorRoute>
                              <LayoutCreator>
                                <CreateCoursePage />
                              </LayoutCreator>
                            </CreatorRoute>
                          } />

                          {/* ========== OLD URL REDIRECTS ========== */}
                          <Route path="/student-dashboard" element={<Navigate to="/learner/dashboard" replace />} />
                          
                          {/* ========== PROFILE & SETTINGS ROUTES ========== */}
                          <Route path="/profile" element={
                            <ProtectedRoute>
                              <LayoutCreator>
                                <ProfilePage />
                              </LayoutCreator>
                            </ProtectedRoute>
                          } />
                          
                          <Route path="/settings" element={
                            <ProtectedRoute>
                              <LayoutCreator>
                                <SettingsPage />
                              </LayoutCreator>
                            </ProtectedRoute>
                          } />

                          {/* 404 Route */}
                          <Route path="*" element={
                            <div className="min-h-screen flex items-center justify-center">
                              <div className="text-center">
                                <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">404</h1>
                                <p className="text-gray-600 dark:text-gray-300 mb-6">Page not found</p>
                                <a 
                                  href="/" 
                                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                  Go Home
                                </a>
                              </div>
                            </div>
                          } />
                        </Routes>
                      </BrowserRouter>
                       </ListeningProvider>
                    </ReadingProvider>
                  </GrammarProvider>
                </WritingProvider>
              </SpeakingProvider> 
            </ProgressProvider>
          </HistoryProvider>
        </ThemeProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}





  












