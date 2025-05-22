import { useState } from 'react';
import SignIn from './SignIn';
import SignUp from './SignUp';

// This component will handle the auth flow between the different screens
const AuthContainer = (props) => {
  // props will include onAuthenticated callback
  const [authState, setAuthState] = useState('signIn'); // signIn, signUp

  // Switch to sign in form
  const handleSwitchToSignIn = () => {
    setAuthState('signIn');
  };

  // Switch to sign up form
  const handleSwitchToSignUp = () => {
    setAuthState('signUp');
  };
  
  // Skip authentication and go directly to the home page
  const handleSkipAuth = () => {
    if (props.onSkipAuth) {
      props.onSkipAuth();
    } else if (props.onAuthenticated) {
      // Fallback to onAuthenticated if onSkipAuth isn't provided
      props.onAuthenticated(false); // Pass false to indicate unauthenticated state
    }
  };  // Handle successful authentication (from either SignIn or SignUp)
  const handleAuthSuccess = (userData) => {
    // Store the user data (can be expanded to use AuthContext later)
    if (userData && userData.uid) {
      // Save basic user info to localStorage or pass to context
      localStorage.setItem('user', JSON.stringify(userData));
    }
    
    // Notify parent component that user is authenticated
    if (props.onAuthenticated) {
      props.onAuthenticated(userData);
    }
  };const renderAuthComponent = () => {
    switch (authState) {
      case 'signIn':
        return (
          <SignIn 
            onSwitchToSignUp={handleSwitchToSignUp} 
            onAuthSuccess={handleAuthSuccess}
            onSkipAuth={handleSkipAuth}
          />
        );
      case 'signUp':
        return (
          <SignUp 
            onSwitchToSignIn={handleSwitchToSignIn} 
            onAuthSuccess={handleAuthSuccess}
            onSkipAuth={handleSkipAuth}
          />
        );
      default:
        return <SignIn onSwitchToSignUp={handleSwitchToSignUp} />;
    }
  };

  return renderAuthComponent();
};

export default AuthContainer;
