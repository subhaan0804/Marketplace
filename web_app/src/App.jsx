import { useState } from 'react';
import './App.css';
import { AuthContainer } from './components/auth';
import { AuthProvider, useAuth } from './context/AuthContext'; // Import useAuth

function App() {
  // const [authenticated, setAuthenticated] = useState(false); // This will be driven by AuthContext
  const [skipAuth, setSkipAuth] = useState(false);
  // Get checkUserSessionWithBackend from AuthContext
  const { currentUser, logout, loading, processUserError } = useAuth(); // Add processUserError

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
        {/* Display the error if it exists */}
        {processUserError && (
          <div style={{ 
            color: 'white', 
            backgroundColor: '#D32F2F', // A reddish error color
            padding: '10px 15px',
            margin: '10px 0',
            borderRadius: '4px',
            textAlign: 'center',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}>
            <strong>Error:</strong> {processUserError}
          </div>
        )}

        {authenticated || skipAuth ? (
          <div>
            <h1>My Marketplace App</h1>
            {authenticated ? (
              <>
                <p>Welcome! You are now logged in (User: {currentUser.displayName || currentUser.email}).</p> {/* Display user email or name */}
                <button 
                  onClick={async () => {
                    await logout(); // Use logout from AuthContext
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
