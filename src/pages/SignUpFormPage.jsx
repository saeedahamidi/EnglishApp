
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Questions from './QuestionsPage';
import { 
  HiOutlineMail, 
  HiOutlineUser, 
  HiOutlineLockClosed, 
  HiOutlineEye, 
  HiOutlineEyeOff,
  HiOutlineCheckCircle,
  HiOutlineAcademicCap,
  HiOutlineBookOpen,
  HiOutlineSparkles,
  HiOutlineExclamationCircle
} from 'react-icons/hi';
import { 
  MdOutlineSchool, 
  MdOutlineCreate 
} from 'react-icons/md';
import './TailwindStyle/SignUpForm.tailwind.css';

export default function SignUpFormPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ 
    email: '', 
    name: '', 
    password: '',
    confirmPassword: ''
  });
  const [role, setRole] = useState('learner');
  const [submitted, setSubmitted] = useState(false);
  const [questions, setQuestions] = useState(false);
  const [error, setError] = useState('');
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const { signup } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return regex.test(email);
  };

  const validateForm = () => {
    if (!formData.email.trim() || !validateEmail(formData.email)) {
      setError('Please enter a valid E-Mail address');
      return false;
    }

    if (!formData.name.trim()) {
      setError('Please enter your name');
      return false;
    }

    if (!formData.password || formData.password.length < 6) {
      setError('Your password must contain at least 6 characters');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Your passwords do not match');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!validateForm()) {
      setShowErrorDialog(true);
      setLoading(false);
      return;
    }

    try {
      console.log('🟡 Sending signup request...');
      
      const result = await signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: role
      });

      console.log('📝 Signup result:', result);

      if (result.success) {
        localStorage.setItem('userId', result.user.id);
        localStorage.setItem('userRole', result.user.role);
        localStorage.setItem('userName', result.user.name);
        
        setSubmitted(true);
      } else {
        setError(result.message || 'Signup failed');
        setShowErrorDialog(true);
      }
    } catch (err) {
      console.error('❌ Signup error:', err);
      setError('Network error. Please try again.');
      setShowErrorDialog(true);
    } finally {
      setLoading(false);
    }
  };

  if (questions && role === 'learner') return <Questions />;

  if (submitted) {
    const userRole = localStorage.getItem('userRole');
    
    if (userRole === 'creator') {
      return (
        <div className="success-container">
          <div className="success-card">
            <div className="success-icon">
              <HiOutlineBookOpen className="text-6xl text-purple-600" />
            </div>
            <h2 className="success-title">
              Welcome, {formData.name}!
            </h2>
            <p className="success-message">
              You're now ready to create your first <span className="success-highlight-purple">English course</span> and share your knowledge with the world!
            </p>
            <button 
              className="btn-continue"
              onClick={() => navigate('/create-course')}
            >
              Start Creating Course
            </button>
          </div>
        </div>
      );
    } else {
      return (
        <div className="success-container">
          <div className="success-card">
            <div className="success-icon">
              <HiOutlineSparkles className="text-6xl text-blue-600" />
            </div>
            <h2 className="success-title">
              Amazing, {formData.name}!
            </h2>
            <p className="success-message">
              Let's personalize your <span className="success-highlight-blue">English learning journey</span> with a few quick questions!
            </p>
            <button 
              className="btn-continue"
              onClick={() => setQuestions(true)}
            >
              Begin Your Journey
            </button>
          </div>
        </div>
      );
    }
  }

  return (
    <div className="signup-container">
      <div className="signup-card">
        {/* Header */}
        <div className="signup-header">
          <h1 className="signup-title">
            Join English Master
          </h1>
          <p className="signup-subtitle">
            Start your <span className="signup-subtitle-highlight-blue">English learning adventure</span> or become a <span className="signup-subtitle-highlight-purple">course creator</span> today
          </p>
        </div>
        
        <form className="signup-form" onSubmit={handleSubmit}>
          {/* Email Field */}
          <div className="form-field">
            <label className="form-label">
              <HiOutlineMail className="w-5 h-5" />
              Email Address
            </label>
            <input 
              type="email" 
              name="email" 
              className={`form-input ${loading ? 'form-input-disabled' : ''}`}
              value={formData.email} 
              onChange={handleChange}
              placeholder="your@email.com"
              disabled={loading}
            />
          </div>
          
          {/* Name Field */}
          <div className="form-field">
            <label className="form-label">
              <HiOutlineUser className="w-5 h-5" />
              Full Name
            </label>
            <input 
              type="text" 
              name="name" 
              className={`form-input ${loading ? 'form-input-disabled' : ''}`}
              value={formData.name} 
              onChange={handleChange}
              placeholder="Enter your full name"
              disabled={loading}
            />
          </div>
          
          {/* Password Field */}
          <div className="password-wrapper">
            <label className="form-label">
              <HiOutlineLockClosed className="w-5 h-5" />
              Password
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              className={`form-input pr-12 ${loading ? 'form-input-disabled' : ''}`}
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 6 characters"
              disabled={loading}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <HiOutlineEye className="w-5 h-5" />
              ) : (
                <HiOutlineEyeOff className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Confirm Password Field */}
          <div className="form-field">
            <label className="form-label">
              <HiOutlineCheckCircle className="w-5 h-5" />
              Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              className={`form-input ${loading ? 'form-input-disabled' : ''}`}
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              disabled={loading}
            />
          </div>
          
          {/* Role Selection */}
          <div className="form-field">
            <label className="form-label">
              <HiOutlineAcademicCap className="w-5 h-5" />
              I want to...
            </label>
            <select 
              name="role" 
              className={`form-select ${loading ? 'form-input-disabled' : ''}`}
              value={role} 
              onChange={(e) => setRole(e.target.value)}
              disabled={loading}
            >
              <option value="learner" className="form-select-option">
                🎓 Learn English
              </option>
              <option value="creator" className="form-select-option">
                📚 Create English Courses
              </option>
            </select>
          </div>
          
          {/* Submit Button */}
          <button 
            type="submit" 
            className="btn-submit"
            disabled={loading}
          >
            {loading ? (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                Creating Your Account...
              </div>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <MdOutlineCreate className="w-5 h-5" />
                Create My Account
              </span>
            )}
          </button>
        </form>

        {/* Login Link */}
        <div className="text-link">
          <p className="text-link-content">
            Already have an account?{' '}
            <button
              type="button"
              className="link-login"
              onClick={() => navigate('/login')}
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>

      {/* Error Dialog */}
      {showErrorDialog && (
        <div className="dialog-overlay">
          <div className="dialog-container">
            <div className="dialog-icon">
              <HiOutlineExclamationCircle className="text-5xl text-red-500" />
            </div>
            <h3 className="dialog-title">
              Registration Issue
            </h3>
            <p className="dialog-message">{error}</p>
            <button 
              className="btn-dialog"
              onClick={() => setShowErrorDialog(false)}
            >
              Understand
            </button>
          </div>
        </div>
      )}
    </div>
  );
}


// import { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import Questions from './QuestionsPage';

// export default function SignUpFormPage() {
//   const [showPassword, setShowPassword] = useState(false);
//   const [formData, setFormData] = useState({ 
//     email: '', 
//     name: '', 
//     password: '',
//     confirmPassword: ''
//   });
//   const [role, setRole] = useState('learner');
//   const [submitted, setSubmitted] = useState(false);
//   const [questions, setQuestions] = useState(false);
//   const [error, setError] = useState('');
//   const [showErrorDialog, setShowErrorDialog] = useState(false);
//   const [loading, setLoading] = useState(false);
  
//   const navigate = useNavigate();
//   const { signup } = useAuth();

//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//     setError('');
//   };

//   const validateEmail = (email) => {
//     const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
//     return regex.test(email);
//   };

//   const validateForm = () => {
//     if (!formData.email.trim() || !validateEmail(formData.email)) {
//       setError('Please enter a valid E-Mail address');
//       return false;
//     }

//     if (!formData.name.trim()) {
//       setError('Please enter your name');
//       return false;
//     }

//     if (!formData.password || formData.password.length < 6) {
//       setError('Your password must contain at least 6 characters');
//       return false;
//     }

//     if (formData.password !== formData.confirmPassword) {
//       setError('Your passwords do not match');
//       return false;
//     }

//     return true;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     if (!validateForm()) {
//       setShowErrorDialog(true);
//       setLoading(false);
//       return;
//     }

//     try {
//       console.log('🟡 Sending signup request...');
      
//       const result = await signup({
//         name: formData.name,
//         email: formData.email,
//         password: formData.password,
//         role: role
//       });

//       console.log('📝 Signup result:', result);

//       if (result.success) {
//         localStorage.setItem('userId', result.user.id);
//         localStorage.setItem('userRole', result.user.role);
//         localStorage.setItem('userName', result.user.name);
        
//         setSubmitted(true);
//       } else {
//         setError(result.message || 'Signup failed');
//         setShowErrorDialog(true);
//       }
//     } catch (err) {
//       console.error('❌ Signup error:', err);
//       setError('Network error. Please try again.');
//       setShowErrorDialog(true);
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (questions && role === 'learner') return <Questions />;

//   if (submitted) {
//     const userRole = localStorage.getItem('userRole');
    
//     if (userRole === 'creator') {
//       return (
//         <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
//           <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-12 w-full max-w-md text-center border border-white/20">
//             <div className="text-6xl mb-6">📚</div>
//             <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
//               Welcome, {formData.name}!
//             </h2>
//             <p className="text-gray-700 mb-8 text-lg leading-relaxed">
//               You're now ready to create your first <span className="text-purple-600 font-semibold">English course</span> and share your knowledge with the world!
//             </p>
//             <button 
//               className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 rounded-2xl hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all duration-300 font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1"
//               onClick={() => navigate('/create-course')}
//             >
//               Start Creating Course
//             </button>
//           </div>
//         </div>
//       );
//     } else {
//       return (
//         <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
//           <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-12 w-full max-w-md text-center border border-white/20">
//             <div className="text-6xl mb-6">🎯</div>
//             <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
//               Amazing, {formData.name}!
//             </h2>
//             <p className="text-gray-700 mb-8 text-lg leading-relaxed">
//               Let's personalize your <span className="text-blue-600 font-semibold">English learning journey</span> with a few quick questions!
//             </p>
//             <button 
//               className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 rounded-2xl hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all duration-300 font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1"
//               onClick={() => setQuestions(true)}
//             >
//               Begin Your Journey
//             </button>
//           </div>
//         </div>
//       );
//     }
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
//       <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-10 w-full max-w-md border border-white/20">
//         {/* Header */}
//         <div className="text-center mb-10">
//           <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
//             Join English Master
//           </h1>
//           <p className="text-lg text-gray-700 leading-relaxed">
//             Start your <span className="text-blue-600 font-semibold">English learning adventure</span> or become a <span className="text-purple-600 font-semibold">course creator</span> today
//           </p>
//         </div>
        
//         <form className="space-y-6" onSubmit={handleSubmit}>
//           {/* Email Field */}
//           <div>
//             <label className="block text-sm font-semibold text-gray-700 mb-3">
//               📧 Email Address
//             </label>
//             <input 
//               type="email" 
//               name="email" 
//               className="w-full px-5 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 bg-white/50"
//               value={formData.email} 
//               onChange={handleChange}
//               placeholder="your@email.com"
//               disabled={loading}
//             />
//           </div>
          
//           {/* Name Field */}
//           <div>
//             <label className="block text-sm font-semibold text-gray-700 mb-3">
//               👤 Full Name
//             </label>
//             <input 
//               type="text" 
//               name="name" 
//               className="w-full px-5 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 bg-white/50"
//               value={formData.name} 
//               onChange={handleChange}
//               placeholder="Enter your full name"
//               disabled={loading}
//             />
//           </div>
          
//           {/* Password Field */}
//           <div className="relative">
//             <label className="block text-sm font-semibold text-gray-700 mb-3">
//               🔒 Password
//             </label>
//             <input
//               type={showPassword ? 'text' : 'password'}
//               name="password"
//               className="w-full px-5 py-4 pr-12 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 bg-white/50"
//               value={formData.password}
//               onChange={handleChange}
//               placeholder="Minimum 6 characters"
//               disabled={loading}
//             />
//             <button
//               type="button"
//               className="absolute right-4 top-12 cursor-pointer text-gray-500 hover:text-purple-600 transition duration-300 text-lg"
//               onClick={() => setShowPassword(!showPassword)}
//             >
//               {showPassword ? '👁️' : '👁️‍🗨️'}
//             </button>
//           </div>

//           {/* Confirm Password Field */}
//           <div>
//             <label className="block text-sm font-semibold text-gray-700 mb-3">
//               ✅ Confirm Password
//             </label>
//             <input
//               type="password"
//               name="confirmPassword"
//               className="w-full px-5 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 bg-white/50"
//               value={formData.confirmPassword}
//               onChange={handleChange}
//               placeholder="Confirm your password"
//               disabled={loading}
//             />
//           </div>
          
//           {/* Role Selection */}
//           <div>
//             <label className="block text-sm font-semibold text-gray-700 mb-3">
//               🎯 I want to...
//             </label>
//             <select 
//               name="role" 
//               className="w-full px-5 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all duration-300 bg-white/50 appearance-none cursor-pointer"
//               value={role} 
//               onChange={(e) => setRole(e.target.value)}
//               disabled={loading}
//             >
//               <option value="learner" className="py-2">🎓 Learn English</option>
//               <option value="creator" className="py-2">📚 Create English Courses</option>
//             </select>
//           </div>
          
//           {/* Submit Button */}
//           <button 
//             type="submit" 
//             className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 rounded-2xl hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all duration-300 font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
//             disabled={loading}
//           >
//             {loading ? (
//               <div className="flex items-center justify-center">
//                 <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
//                 Creating Your Account...
//               </div>
//             ) : (
//               <span className="flex items-center justify-center">
//                  Create My Account
//               </span>
//             )}
//           </button>
//         </form>

//         {/* Login Link */}
//         <div className="mt-8 text-center">
//           <p className="text-gray-600">
//             Already have an account?{' '}
//             <button
//               type="button"
//               className="text-purple-600 hover:text-purple-700 font-bold transition duration-300 hover:underline"
//               onClick={() => navigate('/login')}
//             >
//               Sign in here
//             </button>
//           </p>
//         </div>

//       </div>

//       {/* Error Dialog */}
//       {showErrorDialog && (
//         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
//           <div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl border border-white/20">
//             <div className="text-4xl text-center mb-4">⚠️</div>
//             <h3 className="text-xl font-bold text-gray-900 text-center mb-3">
//               Registration Issue
//             </h3>
//             <p className="text-gray-600 text-center mb-6 leading-relaxed">{error}</p>
//             <button 
//               className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-2xl hover:from-blue-600 hover:to-purple-700 transition duration-300 font-semibold shadow-lg"
//               onClick={() => setShowErrorDialog(false)}
//             >
//               Understand
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }




