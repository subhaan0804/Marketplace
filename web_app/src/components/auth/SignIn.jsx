import { useState } from 'react';
import './Auth.css';

const SignIn = (props) => {
  const { onSwitchToSignUp, onSkipAuth } = props;
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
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

    return newErrors;
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    
    if (Object.keys(newErrors).length === 0) {
      // Here you would connect to Firebase for authentication      console.log('Sign in submitted:', formData);
      // After successful authentication, notify parent
      if (props.onAuthSuccess) {
        props.onAuthSuccess(formData);
      }
    } else {
      setErrors(newErrors);
    }
  };
  return (
    <div className="auth-container">
      <div className="auth-form-container">
        <h1>
          <span className="auth-highlight">Sign</span> In
        </h1>
        <form onSubmit={handleSubmit}>          <div className="form-group">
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
              type="password"
              id="password"
              name="password"
              placeholder=" "
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? 'input-error' : ''}
            />
            <label htmlFor="password">Password</label>
            <span className="password-hint">Atleast 6 characters</span>
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>
            <div className="forgot-password">
            <a href="#">Forgot password?</a>
          </div>

          <button type="submit" className="auth-button">Continue</button>
          
          <button 
            type="button" 
            className="skip-auth-button" 
            onClick={onSkipAuth}
          >
            Skip sign in and continue as guest
          </button>
        </form>
        
        <div className="auth-switch">
          Don't have an account? <a href="#" onClick={onSwitchToSignUp}>Sign up</a>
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

export default SignIn;
