import { useNavigate } from 'react-router-dom';
import './TailwindStyle/Registration.tailwind.css';

function RegistrationPage() {
  const navigate = useNavigate();

  return (
    <div className="registration-container">
      {/* Decorative background elements */}
      <div className="registration-decoration decoration-1"></div>
      <div className="registration-decoration decoration-2"></div>
      <div className="registration-decoration decoration-3"></div>
      <div className="registration-decoration decoration-4"></div>

      {/* Header Section */}
      <div className="registration-header">
        <img 
          src="./logo/logo.png" 
          alt="Easy Learn Logo" 
          className="registration-logo" 
        />
        <h1 className="registration-title">EASY LEARN</h1>
      </div>

      {/* Animated Subtitle */}
      <p className="registration-subtitle">
        <span className="animated-part part1">Learn</span>{' '}
        <span className="animated-part part2">English</span>{' '}
        <span className="animated-part part3">Effortlessly</span>
      </p>

      {/* Action Buttons */}
      <div className="registration-button-group">
        <button 
          className="registration-button"
          onClick={() => navigate('/signup')}
        >
          Start Learning with Email
        </button>
        <button 
          className="registration-button-secondary"
          onClick={() => navigate('/login')}
        >
          Already have an account?
        </button>
      </div>

      {/* Features List */}
      <div className="registration-features">
        <div className="registration-feature">
          <span className="registration-feature-icon">✓</span>
          <span>Personalized Lessons</span>
        </div>
        <div className="registration-feature">
          <span className="registration-feature-icon">✓</span>
          <span>Native Speaker Audio</span>
        </div>
        <div className="registration-feature">
          <span className="registration-feature-icon">✓</span>
          <span>Progress Tracking</span>
        </div>
      </div>

      {/* Footer */}
      <div className="registration-footer">
        Join thousands of students mastering English and creator
      </div>
    </div>
  );
}

export default RegistrationPage;
