import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

interface FormData {
  username: string;
  masterPassword: string;
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<FormData>({
    username: '',
    masterPassword: ''
  });
  const [errors, setErrors] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
        username: formData.username,
        masterPassword: formData.masterPassword
      }),
      });

      const data = await response.json();

      if (response.ok) {
        // Store token and user info in localStorage
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // Navigate based on whether it's first login
        if (data.isFirstLogin) {
          navigate('/login-success');
        } else if (data.requiresOTP) {
          // For returning users, navigate to OTP verification
          navigate('/otp-verification', { 
            state: { 
              phoneLastDigits: data.user.phoneNumber.slice(-3),
              user: data.user 
            } 
          });
        } else {
          navigate('/dashboard');
        }
      } else {
        setErrors(data.error || 'Login failed');
      }
    } catch (error) {
      setErrors('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors('');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>Welcome Back</h1>
          <p>Sign in to access your SecureVault</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={formData.username}
              onChange={(e) => handleInputChange('username', e.target.value)}
              placeholder="Enter your username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Master Password</label>
            <input
              type="password"
              id="password"
              value={formData.masterPassword}
              onChange={(e) => handleInputChange('masterPassword', e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          
          {errors && <div className="error-message">{errors}</div>}

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="login-footer">
          <p>
            Don't have an account?{' '}
            <button onClick={() => navigate('/signup')} className="link-button">
              Sign Up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
