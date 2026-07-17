import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './SignUpPage.css';

interface FormData {
  username: string;
  masterPassword: string;
  confirmPassword: string;
  countryCode: string;
  phoneNumber: string;
}

interface FormErrors {
  username?: string;
  masterPassword?: string;
  confirmPassword?: string;
  phoneNumber?: string;
}

const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<FormData>({
    username: '',
    masterPassword: '',
    confirmPassword: '',
    countryCode: '+1',
    phoneNumber: ''
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);

  const validatePassword = (password: string): string | null => {
    if (password.length < 9) {
      return 'Password must be at least 9 characters long';
    }
    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one capital letter';
    }
    if (!/[0-9]/.test(password) && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      return 'Password must contain at least one number OR special character';
    }
    return null;
  };

  const validatePhoneNumber = (phone: string, countryCode: string): string | null => {
    const cleanPhone = phone.replace(/\D/g, '');
    
    if (countryCode === '+1') {
      // US phone numbers: 10 digits
      if (cleanPhone.length !== 10) {
        return 'US phone number must be exactly 10 digits';
      }
      if (!/^[2-9]\d{9}$/.test(cleanPhone)) {
        return 'Invalid US phone number format';
      }
    } else if (countryCode === '+353') {
      // Irish phone numbers: typically 9-10 digits, starting with specific patterns
      if (cleanPhone.length < 9 || cleanPhone.length > 10) {
        return 'Irish phone number must be 9-10 digits';
      }
      if (!/^8[0-9]\d{7,8}$/.test(cleanPhone) && !/^1\d{8,9}$/.test(cleanPhone) && !/^2\d{8,9}$/.test(cleanPhone)) {
        return 'Invalid Irish phone number format';
      }
    }
    
    return null;
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters long';
    }

    const passwordError = validatePassword(formData.masterPassword);
    if (passwordError) {
      newErrors.masterPassword = passwordError;
    }

    if (formData.masterPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    const phoneError = validatePhoneNumber(formData.phoneNumber, formData.countryCode);
    if (phoneError) {
      newErrors.phoneNumber = phoneError;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: formData.username,
            masterPassword: formData.masterPassword,
            countryCode: formData.countryCode,
            phoneNumber: formData.phoneNumber
          }),
        });

        const data = await response.json();

        if (response.ok) {
          alert('Account created successfully! Please log in.');
          navigate('/login');
        } else {
          alert(data.error || 'Registration failed');
        }
      } catch (error) {
        console.error('Registration error:', error);
        alert('Registration failed. Please try again.');
      }
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing (only for validated fields)
    if (field !== 'countryCode' && errors[field as keyof Omit<FormErrors, 'countryCode'>]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <div className="signup-header">
          <h1>Create Account</h1>
          <p>Join SecureVault to protect your passwords</p>
        </div>

        <form onSubmit={handleSubmit} className="signup-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={formData.username}
              onChange={(e) => handleInputChange('username', e.target.value)}
              className={errors.username ? 'error' : ''}
              placeholder="Choose a username"
            />
            {errors.username && <span className="error-message">{errors.username}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="masterPassword">Master Password</label>
            <div className="password-input">
              <input
                type={showPassword ? 'text' : 'password'}
                id="masterPassword"
                value={formData.masterPassword}
                onChange={(e) => handleInputChange('masterPassword', e.target.value)}
                className={errors.masterPassword ? 'error' : ''}
                placeholder="Create a strong password"
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.masterPassword && <span className="error-message">{errors.masterPassword}</span>}
            <div className="password-requirements">
              <small>Password must:</small>
              <ul>
                <li className={formData.masterPassword.length >= 9 ? 'valid' : ''}>
                  Be at least 9 characters
                </li>
                <li className={/[A-Z]/.test(formData.masterPassword) ? 'valid' : ''}>
                  Contain a capital letter
                </li>
                <li className={/[0-9]/.test(formData.masterPassword) || /[!@#$%^&*(),.?":{}|<>]/.test(formData.masterPassword) ? 'valid' : ''}>
                  Contain a number OR special character
                </li>
              </ul>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              id="confirmPassword"
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              className={errors.confirmPassword ? 'error' : ''}
              placeholder="Re-enter your password"
            />
            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="phoneNumber">Phone Number (for 2FA)</label>
            <div className="phone-input">
              <select
                value={formData.countryCode}
                onChange={(e) => handleInputChange('countryCode', e.target.value)}
                className="country-code"
              >
                <option value="+1">🇺🇸 +1 (US)</option>
                <option value="+353">🇮🇪 +353 (Ireland)</option>
              </select>
              <input
                type="tel"
                id="phoneNumber"
                value={formData.phoneNumber}
                onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                className={errors.phoneNumber ? 'error' : ''}
                placeholder={formData.countryCode === '+1' ? '1234567890' : '861234567'}
              />
            </div>
            {errors.phoneNumber && <span className="error-message">{errors.phoneNumber}</span>}
            <small className="phone-hint">
              {formData.countryCode === '+1' 
                ? 'Enter 10-digit US phone number' 
                : 'Enter 9-10 digit Irish phone number'}
            </small>
          </div>

          <button type="submit" className="signup-button">
            Create Account
          </button>
        </form>

        <div className="signup-footer">
          <p>
            Already have an account?{' '}
            <button onClick={() => navigate('/login')} className="link-button">
              Log In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
