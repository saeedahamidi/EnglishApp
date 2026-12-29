
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './TailwindStyle/FirstHome.tailwind.css';

export default function FirstHome() {
  const navigate = useNavigate();

  useEffect(() => {
    
    const navTimer = setTimeout(() => {
      navigate('/registration');
    }, 10000); 
    return () => {
      clearTimeout(navTimer);
    };
  }, [navigate]);

  return (
    <div className="home-container">
      <div className="home-content">
        <img src="logo/logo.png" alt="logo" className="home-logo" />
        <h1 className="home-title">EASY LEARN</h1>
      </div>
    </div>
  );
}










