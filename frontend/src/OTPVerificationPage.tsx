import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './OTPVerificationPage.css';

const OTPVerificationPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [phoneLastDigits, setPhoneLastDigits] = useState('');
  const [remainingAttempts, setRemainingAttempts] = useState(3);
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  useEffect(() => {
    // Get phone digits from location state or send OTP
    const state = location.state as any;
    if (state?.phoneLastDigits) {
      setPhoneLastDigits(state.phoneLastDigits);
    } else {
      // If no state, redirect to login
      navigate('/login');
      return;
    }

    // Send OTP automatically when page loads
    sendOTP();
  }, [navigate, location.state]);

  const sendOTP = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        navigate('/login');
        return;
      }

      const data = await response.json();
      if (response.ok) {
        setPhoneLastDigits(data.phoneLastDigits);
        setResendSuccess(false);
      } else {
        setError(data.error || 'Failed to send OTP');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    }
  };

  const handleResendOTP = async () => {
    setIsResending(true);
    setError('');
    await sendOTP();
    setIsResending(false);
  };

  const handleInputChange = (index: number, value: string) => {
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    // Auto-focus next input
    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`) as HTMLInputElement;
      if (nextInput) nextInput.focus();
    }
    
    setError('');
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`) as HTMLInputElement;
      if (prevInput) prevInput.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const otpCode = otp.join('');
    if (otpCode.length !== 4) {
      setError('Please enter all 4 digits');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ code: otpCode })
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        navigate('/login');
        return;
      }

      const data = await response.json();
      
      if (response.ok) {
        // OTP verified, navigate to dashboard
        navigate('/dashboard');
      } else {
        if (data.remainingAttempts !== undefined) {
          setRemainingAttempts(data.remainingAttempts);
          setError(`${data.error}. ${data.remainingAttempts} attempts remaining.`);
        } else {
          setError(data.error || 'Invalid OTP');
        }
        
        // Clear OTP inputs on error
        setOtp(['', '', '', '']);
        
        // Focus first input
        const firstInput = document.getElementById('otp-0') as HTMLInputElement;
        if (firstInput) firstInput.focus();
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    navigate('/');
  };

  if (remainingAttempts <= 0) {
    return (
      <div className="otp-container">
        <div className="otp-header">
          <div className="header-content">
            <div className="header-logo">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="8" y="16" width="24" height="18" rx="2" fill="white"/>
                <rect x="14" y="10" width="12" height="16" rx="2" fill="white" fillOpacity="0.8"/>
                <circle cx="20" cy="18" r="3" fill="#4A90E2"/>
                <rect x="17" y="22" width="6" height="1" rx="0.5" fill="#4A90E2"/>
                <rect x="17" y="24" width="6" height="1" rx="0.5" fill="#4A90E2"/>
                <rect x="17" y="26" width="6" height="1" rx="0.5" fill="#4A90E2"/>
              </svg>
              <div className="logo-text">
                <h1>SecureVault</h1>
                <p>Secure authentication required</p>
              </div>
            </div>
          </div>
          <button 
            className="logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

        <div className="otp-content">
          <div className="otp-error-state">
            <div className="error-icon">
              <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="40" cy="40" r="40" fill="#dc3545" fillOpacity="0.1"/>
                <path d="M40 20L40 40M40 50L40 50.01" stroke="#dc3545" strokeWidth="4" strokeLinecap="round"/>
              </svg>
            </div>
            <h2>Authentication Failed</h2>
            <p>Maximum attempts exceeded. Please login again to receive a new OTP.</p>
            <button 
              className="back-to-login-button"
              onClick={() => navigate('/login')}
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="otp-container">
      <div className="otp-header">
        <div className="header-content">
          <div className="header-logo">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="8" y="16" width="24" height="18" rx="2" fill="white"/>
              <rect x="14" y="10" width="12" height="16" rx="2" fill="white" fillOpacity="0.8"/>
              <circle cx="20" cy="18" r="3" fill="#4A90E2"/>
              <rect x="17" y="22" width="6" height="1" rx="0.5" fill="#4A90E2"/>
              <rect x="17" y="24" width="6" height="1" rx="0.5" fill="#4A90E2"/>
              <rect x="17" y="26" width="6" height="1" rx="0.5" fill="#4A90E2"/>
            </svg>
            <div className="logo-text">
              <h1>SecureVault</h1>
              <p>Two-factor authentication</p>
            </div>
          </div>
        </div>
        <button 
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

      <div className="otp-content">
        <div className="otp-verification">
          <div className="otp-icon">
            <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="20" y="30" width="40" height="30" rx="4" fill="#4A90E2" fillOpacity="0.2"/>
              <rect x="20" y="30" width="40" height="30" rx="4" stroke="#4A90E2" strokeWidth="3"/>
              <path d="M30 45H50M30 50H45" stroke="#4A90E2" strokeWidth="3" strokeLinecap="round"/>
              <circle cx="60" cy="25" r="8" fill="#4A90E2"/>
              <path d="M56 25L59 28L64 21" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          
          <h2>Verify Your Identity</h2>
          <p className="otp-instruction">
            We've sent a 4-digit code to your phone number ending in 
            <span className="phone-digits">***{phoneLastDigits}</span>
          </p>
          
          <form onSubmit={handleSubmit} className="otp-form">
            <div className="otp-inputs">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleInputChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="otp-input"
                  autoFocus={index === 0}
                />
              ))}
            </div>

            {error && <div className="error-message">{error}</div>}
            {resendSuccess && <div className="success-message">OTP resent successfully!</div>}

            <button type="submit" className="verify-button" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify Code'}
            </button>
          </form>

          <div className="otp-resend">
            <p>
              Didn't receive the code? 
              <button 
                type="button"
                className="resend-button"
                onClick={handleResendOTP}
                disabled={isResending}
              >
                {isResending ? 'Sending...' : 'Resend OTP'}
              </button>
            </p>
            <p className="attempts-remaining">
              {remainingAttempts} attempts remaining
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTPVerificationPage;
