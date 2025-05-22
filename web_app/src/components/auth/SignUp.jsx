import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

const SignUp = (props) => {
  const { onSwitchToSignIn, onSkipAuth } = props;
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Only allow numbers for phone number field
    if (name === 'phoneNumber' && value !== '') {
      // Check if input contains only numbers
      const numericValue = value.replace(/[^0-9]/g, '');
      
      if (value !== numericValue) {
        // If non-numeric characters were entered, use the filtered value
        setFormData({
          ...formData,
          [name]: numericValue,
        });
        return;
      }
    }
    
    setFormData({
      ...formData,
      [name]: value,
    });
    
    // Clear error when user types
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    }

    return newErrors;
  };  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const { login } = useAuth();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    
    if (Object.keys(newErrors).length === 0) {
      setIsLoading(true);
      setApiError(null);
      
      // Import at component level to avoid circular dependencies
      const { signUp } = await import('../../services/authService');
      
      try {
        const result = await signUp(formData);
        
        if (result.success) {
          console.log('Sign up successful', result.user);
          
          // Log in the user with the new credentials
          login(result.user);
          
          // Complete the sign up process
          if (props.onAuthSuccess) {
            props.onAuthSuccess(result.user);
          }
        } else {
          setApiError(result.error);
        }
      } catch (error) {
        console.error('Signup error:', error);
        setApiError('An unexpected error occurred. Please try again.');
      } finally {
        setIsLoading(false);
      }
    } else {
      setErrors(newErrors);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form-container">
        <h1>
          <span className="auth-highlight">Sign</span> Up
        </h1>
        <form onSubmit={handleSubmit}>          <div className="form-group">
            <input
              type="text"
              id="username"
              name="username"
              placeholder=" "
              value={formData.username}
              onChange={handleChange}
              className={errors.username ? 'input-error' : ''}
            />
            <label htmlFor="username">Username</label>
            {errors.username && <span className="error-message">{errors.username}</span>}
          </div>          <div className="form-group">
            <input
              type="email"
              id="email"
              name="email"
              placeholder=" "
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? 'input-error' : ''}
            />
            <label htmlFor="email">Email</label>
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>          <div className="form-group">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              name="password"
              placeholder=" "
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? 'input-error' : ''}
            />
            <label htmlFor="password">Password</label>            <button 
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword(prev => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              )}
            </button>
            <span className="password-hint">Atleast 6 characters</span>
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>          <div className="form-group">
            <input
              type={showConfirmPassword ? "text" : "password"}
              id="confirmPassword"
              name="confirmPassword"
              placeholder=" "
              value={formData.confirmPassword}
              onChange={handleChange}
              className={errors.confirmPassword ? 'input-error' : ''}
            />
            <label htmlFor="confirmPassword">Re-enter password</label>            <button 
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowConfirmPassword(prev => !prev)}
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              title={showConfirmPassword ? "Hide password" : "Show password"}
            >
              {showConfirmPassword ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              )}
            </button>
            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
          </div><div className="form-group">            <input
              type="tel"
              id="phoneNumber"
              name="phoneNumber"
              placeholder=" "
              value={formData.phoneNumber}
              onChange={handleChange}
              onKeyDown={(e) => {
                // Allow only numbers, backspace, delete, tab, arrows, home, end
                const allowedKeys = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
                const isNumber = /[0-9]/.test(e.key);
                
                if (!isNumber && !allowedKeys.includes(e.key) && !e.ctrlKey && !e.metaKey) {
                  e.preventDefault();
                }
              }}
              pattern="[0-9]*"
              inputMode="numeric"
              className={errors.phoneNumber ? 'input-error' : ''}
            />
            <label htmlFor="phoneNumber">Phone Number</label>
            {errors.phoneNumber && <span className="error-message">{errors.phoneNumber}</span>}          </div>          {apiError && (
            <div className="api-error-message">
              {apiError}
            </div>
          )}
          
          <button 
            type="submit" 
            className="auth-button" 
            disabled={isLoading}
          >
            {isLoading ? 'Signing up...' : 'Continue'}
          </button>
          
          <button 
            type="button" 
            className="skip-auth-button" 
            onClick={onSkipAuth}
            disabled={isLoading}
          >
            Skip sign up and continue as guest
          </button>
        </form>
        
        <div className="auth-switch">
          Already have an account? <a href="#" onClick={onSwitchToSignIn}>Sign in</a>
        </div>
      </div>
        <div className="auth-social-section">
        <div className="auth-divider">
          <span className="divider-line"></span>
          <span className="divider-text">OR</span>
          <span className="divider-line"></span>
        </div>
        <div className="social-text-container">
          <p className="social-common-text">Continue with</p>
          <div className="social-icons-row">
            <button className="social-icon-button">
              <img src="/google-icon.svg" alt="Google" className="social-icon" />
            </button>
            <button className="social-icon-button">
              <img src="/apple-icon.svg" alt="Apple" className="social-icon" />
            </button>
            <button className="social-icon-button">
              <img src="/Microsoft_icon.svg" alt="Microsoft" className="social-icon" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
