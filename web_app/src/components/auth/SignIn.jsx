import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import './Auth.css';

const SignIn = (props) => {
  const { onSwitchToSignUp, onSkipAuth } = props;
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isGooglePopupOpen, setIsGooglePopupOpen] = useState(false);
  const { login, sendPasswordReset, signInWithGoogle, clearProcessUserError } = useAuth();
  const toast = useToast();
  useEffect(() => {
    // Check if we're coming from a successful registration
    const params = new URLSearchParams(window.location.search);
    if (params.get('registered') === 'true') {
      // Show success toast for registration
      toast.success('Account created successfully! Please sign in.', 5000);
      // Clear the URL parameter
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [toast]);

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
      
      try {
        await login(formData.email, formData.password);
        toast.success('Login successful! Welcome back.');
        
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
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    } else {
      setErrors(newErrors);
    }
  };  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (formData.email) {
      setIsLoading(true);
      try {
        await sendPasswordReset(formData.email);
        toast.info(`Password reset email sent to ${formData.email}`, 5000);
      } catch (error) {
        console.error('Password reset error:', error);
        let errorMessage = 'Failed to send password reset email.';
        if (error.code === 'auth/user-not-found') {
          errorMessage = 'No user found with this email address.';
        }
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    } else {
      setErrors({
        ...errors,
        email: 'Please enter your email to reset password'
      });
    }
  };  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setIsGooglePopupOpen(true);
    
    try {
      await signInWithGoogle();
      toast.success('Google sign-in successful!');
      // onAuthSuccess should be called by the onAuthStateChanged listener in AuthContext
      // if it leads to a successful login and backend processing.
      // If props.onAuthSuccess is meant to close a modal or redirect, that logic might need adjustment
      // based on how currentUser state changes in App.jsx or parent components.
      if (props.onAuthSuccess) {
        // This might be called prematurely if onAuthStateChanged hasn't finished its full flow yet.
        // Consider relying on currentUser state change in a parent component for redirection/modal close.
        // For now, we keep it, but it's a point of attention.
        // props.onAuthSuccess(); 
      }    } catch (error) {
      console.error('Google Sign-In error in component:', error);
      console.log('Error code:', error.code);
      console.log('Error message:', error.message);
      
      // Handle user cancellation silently - check multiple possible cancellation indicators
      if (error.code === 'auth/popup-closed-by-user' || 
          error.code === 'auth/cancelled-popup-request' ||
          error.code === 'auth/user-cancelled' ||
          error.message?.includes('cancelled') ||
          error.message?.includes('closed') ||
          (error.message?.includes('popup') && error.message?.includes('user'))) {
        // User cancelled - this is not an error, just return silently
        console.log('User cancelled Google sign-in - handling silently');
        return;
      }
      
      // For actual errors, show appropriate error messages
      let errorMessage = 'Failed to sign in with Google. Please try again.';
      if (error.code === 'auth/popup-blocked') {
        errorMessage = "Google sign-in popup was blocked. Please allow popups and try again.";
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = "Network error during Google sign-in. Please check your connection.";
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = "Invalid Google credentials. Please try again.";
      } else if (error.code === 'auth/account-exists-with-different-credential') {
        errorMessage = "An account already exists with this email using a different sign-in method.";
      }
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
      setIsGooglePopupOpen(false);
    }
  };
  return (
    <div className="auth-container">{/* Reset modal removed - toast notifications used instead */}
      <div className="auth-form-container">
          <img src="/logo-icon.svg" alt="logo-icon" />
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
              </a>            </div>
          
          <button 
            type="submit" 
            className="auth-button"
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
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
          <p className="social-common-text">Continue with</p>          <div className="social-icons-row">
            <button type="button" className="social-icon-button" onClick={handleGoogleSignIn} disabled={isLoading || isGooglePopupOpen}>
              <img src="/google-icon.svg" alt="Google" className="social-icon" />
            </button>
            <button type="button" className="social-icon-button" disabled={isLoading}> {/* Add onClick handlers for Apple/Microsoft later */}
              <img src="/apple-icon.svg" alt="Apple" className="social-icon" />
            </button>
            <button type="button" className="social-icon-button" disabled={isLoading}> {/* Add onClick handlers for Apple/Microsoft later */}
              <img src="/microsoft-icon.svg" alt="Microsoft" className="social-icon" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
