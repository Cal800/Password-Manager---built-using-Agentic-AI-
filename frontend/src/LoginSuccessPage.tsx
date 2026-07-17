import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginSuccessPage.css';

const LoginSuccessPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Auto-redirect to dashboard after 3 seconds
    const timer = setTimeout(() => {
      navigate('/dashboard');
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="success-container">
      <div className="success-card">
        <div className="success-icon">
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="40" cy="40" r="38" fill="#28A745" fillOpacity="0.1"/>
            <circle cx="40" cy="40" r="38" stroke="#28A745" strokeWidth="2"/>
            <path d="M25 40L35 50L55 30" stroke="#28A745" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        
        <div className="success-content">
          <h1>Successful Login!</h1>
          <p>Welcome back to SecureVault</p>
          
          <div className="success-details">
            <p>You have successfully authenticated and your vault is now accessible.</p>
            <p>All your passwords and sensitive data are securely encrypted and protected.</p>
            <p><strong>Redirecting to dashboard in 3 seconds...</strong></p>
          </div>
          
          <div className="success-actions">
            <button className="primary-button" onClick={() => navigate('/dashboard')}>
              Go to Dashboard Now
            </button>
            <button className="secondary-button" onClick={() => navigate('/')}>
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginSuccessPage;
