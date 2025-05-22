import { useState } from 'react';
import './App.css';
import { AuthContainer } from './components/auth';
import { AuthProvider, useAuth } from './context/AuthContext'; // Import useAuth

function App() {
  // const [authenticated, setAuthenticated] = useState(false); // This will be driven by AuthContext
  const [skipAuth, setSkipAuth] = useState(false);
  const { currentUser, logout, loading } = useAuth(); // Get currentUser and logout from AuthContext

  // Function to handle skipping authentication
  const handleSkipAuth = () => {
    setSkipAuth(true);
  };

  // Determine authenticated status from currentUser
  const authenticated = !!currentUser;

  // Show loading indicator while AuthContext is initializing
  if (loading) {
    return <div>Loading...</div>; // Or a more sophisticated loading spinner
  }

  return (
      <div className="app">
        {authenticated || skipAuth ? (
          <div>
            <h1>My Marketplace App</h1>
            {authenticated ? (
              <>
                <p>Welcome! You are now logged in (User: {currentUser.email}).</p> {/* Display user email or name */}
                <button 
                  onClick={async () => {
                    await logout(); // Use logout from AuthContext
                    // setAuthenticated(false); // AuthContext will update currentUser, which updates 'authenticated'
                    // If skipAuth was true and user logs out, reset skipAuth to see login form again
                    if (skipAuth) setSkipAuth(false); 
                  }} 
                  className="logout-button"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <p>Welcome! You're browsing as a guest.</p>
                <button onClick={() => setSkipAuth(false)} className="login-button">
                  Sign In
                </button>
              </>
            )}
          </div>
        ) : (
          <AuthContainer 
            onSkipAuth={handleSkipAuth} 
          />
        )}
      </div>
  );
}

export default App
