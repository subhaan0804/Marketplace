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
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const { signup, signInWithGoogle } = useAuth(); // Ensure signInWithGoogle is imported from useAuth

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Special handling for phone number
    if (name === 'phoneNumber') {
      // Remove non-numeric characters and limit to 10 digits
      const numericValue = value.replace(/[^0-9]/g, '');
      const limitedValue = numericValue.slice(0, 10);
      
      // Always use the cleaned and limited value for phone numbers
      setFormData({
        ...formData,
        [name]: limitedValue,
      });
      
      // Clear error when user types valid input
      if (errors[name]) {
        setErrors({
          ...errors,
          [name]: '',
        });
      }
      return;
    }
    
    // Handle all other fields normally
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
    } else if (formData.phoneNumber.length < 10) {
      newErrors.phoneNumber = 'Phone number must be 10 digits';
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
        // Prepare additional data for the backend profile
        const additionalData = {
          username: formData.username,
          phoneNumber: formData.phoneNumber
        };

        // Call the signup function from AuthContext, passing email, password, and additionalData
        const userCredential = await signup(formData.email, formData.password, additionalData);
        
        // Utilize userCredential for immediate feedback and validation
        if (userCredential?.user) {
          const { user } = userCredential;
          
          // Log successful user creation with details
          console.log('Firebase user created successfully:', {
            uid: user.uid,
            email: user.email,
            emailVerified: user.emailVerified,
            creationTime: user.metadata?.creationTime,
          });

          // Check if email needs verification
          if (!user.emailVerified) {
            // Note: Email verification can be implemented here if needed
            console.log('User email not verified. Consider implementing email verification flow.');
          }          // Provide immediate user feedback about successful account creation
          console.log('Account created successfully! Please check your email for verification if required.');
          console.log('User UID stored for debugging:', user.uid);
          
          // Store the newly created user UID for potential use in error handling
          localStorage.setItem('last-signup-uid', user.uid);
          
          // Add a small delay to ensure the console.log is visible before navigation
          setTimeout(() => {
            console.log('Switching to sign-in view...');
            onSwitchToSignIn();
          }, 1000); // 1 second delay to see the success message
        } else {
          throw new Error('User creation succeeded but user object is missing');
        }

      } catch (error) {
        console.error('Signup error:', error);
        
        // Enhanced error handling using userCredential context
        let errorMessage = 'An unexpected error occurred. Please try again.';
        
        if (error.code === 'auth/email-already-in-use') {
          errorMessage = 'This email address is already in use.';
        } else if (error.code === 'auth/weak-password') {
          errorMessage = 'The password is too weak. Please choose a stronger password.';
        } else if (error.code === 'auth/invalid-email') {
          errorMessage = 'The email address is not valid.';
        } else if (error.code === 'auth/operation-not-allowed') {
          errorMessage = 'Email/password accounts are not enabled. Please contact support.';
        } else if (error.code === 'auth/network-request-failed') {
          errorMessage = 'Network error. Please check your connection and try again.';
        }
        
        setApiError(errorMessage);
        
        // Clear any stored signup attempt data on error
        localStorage.removeItem('last-signup-uid');
      } finally {
        setIsLoading(false);
      }
    } else {
      setErrors(newErrors);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setApiError(null);
    try {
      await signInWithGoogle();
      // Successful authentication via Google will trigger onAuthStateChanged in AuthContext,
      // which then calls /process-user. The user will be effectively logged in.
      // No need to call onSwitchToSignIn() or props.onAuthSuccess() here,
      // as the global auth state change should handle UI updates (e.g., redirecting to app).
    } catch (error) {
      console.error('Google Sign-Up error in SignUp component:', error);
      let errorMessage = 'Failed to sign up with Google. Please try again.';
      if (error.code === 'auth/popup-closed-by-user') {
        errorMessage = 'Google sign-up was cancelled.';
      } else if (error.message && error.message.includes("Google sign-in")) {
        // This checks if AuthContext already set a more specific error message for Google sign-in
        errorMessage = error.message; 
      }
      setApiError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form-container">
          <img src="/logo-icon.svg" alt="logo-icon" />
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
            />            <label htmlFor="phoneNumber">Phone Number</label>
            <span className="phone-hint">(10 digits max)</span>
            {errors.phoneNumber && <span className="error-message">{errors.phoneNumber}</span>}</div>          {apiError && (
            <div className="api-error-message">
              {apiError}
            </div>
          )}
          
          <button 
            type="submit" 
            className="auth-button" 
            disabled={isLoading}
          >
            {isLoading ? 'Signing up...' : 'Sign Up'}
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
            <button type="button" className="social-icon-button" onClick={handleGoogleSignIn} disabled={isLoading}>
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

export default SignUp;
