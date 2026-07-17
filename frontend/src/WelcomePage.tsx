import React from 'react';
import { useNavigate } from 'react-router-dom';
import './WelcomePage.css';

const WelcomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="welcome-container">
      <div className="welcome-content">
        <div className="auth-options">
          <h1>Welcome to SecureVault</h1>
          <p>Your secure password storage facility</p>
          
          <div className="auth-buttons">
            <button 
              className="auth-button primary"
              onClick={() => navigate('/signup')}
            >
              Sign Up
            </button>
            <button 
              className="auth-button secondary"
              onClick={() => navigate('/login')}
            >
              Log In
            </button>
          </div>
        </div>
        
        <div className="logo-section">
          <div className="vault-logo">
            <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="20" y="40" width="80" height="60" rx="8" fill="#4A90E2"/>
              <rect x="35" y="25" width="50" height="40" rx="6" fill="#357ABD"/>
              <circle cx="60" cy="45" r="8" fill="#FFFFFF"/>
              <rect x="50" y="55" width="20" height="3" rx="1.5" fill="#FFFFFF"/>
              <rect x="50" y="62" width="20" height="3" rx="1.5" fill="#FFFFFF"/>
              <rect x="50" y="69" width="20" height="3" rx="1.5" fill="#FFFFFF"/>
            </svg>
            <h2>SecureVault</h2>
            <p>Protecting your digital life</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomePage;
