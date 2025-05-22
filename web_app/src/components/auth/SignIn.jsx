import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

const SignIn = (props) => {
  const { onSwitchToSignUp, onSkipAuth } = props;
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const { login, sendPasswordReset, signInWithGoogle } = useAuth(); 

  useEffect(() => {
    // Check if we're coming from a successful registration
    const params = new URLSearchParams(window.location.search);
    if (params.get('registered') === 'true') {
      setRegistrationSuccess(true);
      // Clear the URL parameter
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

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
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    
    if (Object.keys(newErrors).length === 0) {
      setIsLoading(true);
      setApiError(null);
      
      try {
        await login(formData.email, formData.password);
        
        if (props.onAuthSuccess) {
          props.onAuthSuccess(); 
        }
      } catch (error) {
        console.error('Login error:', error);
        let errorMessage = 'An unexpected error occurred. Please try again.';
        if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
          errorMessage = 'Invalid email or password.';
        } else if (error.code === 'auth/too-many-requests') {
          errorMessage = 'Too many login attempts. Please try again later.';
        }
        setApiError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    } else {
      setErrors(newErrors);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (formData.email) {
      setIsLoading(true);
      setApiError(null); // Clear previous API errors
      try {
        await sendPasswordReset(formData.email);
        setShowResetModal(true);
      } catch (error) {
        console.error('Password reset error:', error);
        let errorMessage = 'Failed to send password reset email.';
        if (error.code === 'auth/user-not-found') {
          errorMessage = 'No user found with this email address.';
        }
        setApiError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    } else {
      setErrors({
        ...errors,
        email: 'Please enter your email to reset password'
      });
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setApiError(null);
    try {
      await signInWithGoogle();
      // onAuthSuccess should be called by the onAuthStateChanged listener in AuthContext
      // if it leads to a successful login and backend processing.
      // If props.onAuthSuccess is meant to close a modal or redirect, that logic might need adjustment
      // based on how currentUser state changes in App.jsx or parent components.
      if (props.onAuthSuccess) {
        // This might be called prematurely if onAuthStateChanged hasn't finished its full flow yet.
        // Consider relying on currentUser state change in a parent component for redirection/modal close.
        // For now, we keep it, but it's a point of attention.
        // props.onAuthSuccess(); 
      }
    } catch (error) {
      console.error('Google Sign-In error in component:', error);
      let errorMessage = 'Failed to sign in with Google. Please try again.';
      if (error.code === 'auth/popup-closed-by-user') {
        errorMessage = 'Google sign-in was cancelled.';
      } else if (error.message) {
        // Use the message from processUserError if set by AuthContext for Google sign-in errors
        errorMessage = error.message.includes("Google sign-in") ? error.message : errorMessage;
      }
      setApiError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {registrationSuccess && (
        <div className="success-message">
          Registration successful! Please sign in with your credentials.
        </div>
      )}
      {showResetModal && (
        <div className="reset-modal-overlay">
          <div className="reset-modal">
            <h2>Check Your Email</h2>
            <p>
              We've sent a password reset link to: <br /> <span className="email-highlight">{formData.email}</span>
            </p>
            <p>
              Please check your inbox and follow the instructions to reset your password. 
              The link will expire in 24 hours for security reasons.
            </p>
            <button onClick={() => setShowResetModal(false)}>
              Got it
            </button>
          </div>
        </div>
      )}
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
          </div>            <div className="forgot-password">
              <a 
                href="#" 
                onClick={handleResetPassword}
              >
                Forgot password?
              </a>
            </div>{apiError && (
            <div className="api-error-message">
              {apiError}
            </div>
          )}
          
          <button 
            type="submit" 
            className="auth-button"
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Continue'}
          </button>
          
          <button 
            type="button" 
            className="skip-auth-button" 
            onClick={onSkipAuth}
            disabled={isLoading}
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
            <button type="button" className="social-icon-button" onClick={handleGoogleSignIn} disabled={isLoading}>
              <img src="/google-icon.svg" alt="Google" className="social-icon" />
            </button>
            <button type="button" className="social-icon-button" disabled={isLoading}> {/* Add onClick handlers for Apple/Microsoft later */}
              <img src="/apple-icon.svg" alt="Apple" className="social-icon" />
            </button>
            <button type="button" className="social-icon-button" disabled={isLoading}> {/* Add onClick handlers for Apple/Microsoft later */}
              <img src="/Microsoft_icon.svg" alt="Microsoft" className="social-icon" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
