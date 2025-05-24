import { useState, useEffect } from 'react';
import './App.css';
import { AuthContainer } from './components/auth';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar/Navbar';

function App() {
  const [skipAuth, setSkipAuth] = useState(false);
  const { currentUser, logout, loading, processUserError, isSyncingProfile } = useAuth(); // Add isSyncingProfile

  const handleSkipAuth = () => {
    setSkipAuth(true);
  };

  const authenticated = !!currentUser;
  if (loading) {
    return <div>Loading...</div>;
  }
  return (
      <div className="app">
        <Navbar />
        {processUserError && (
          <div style={{ 
            color: 'white', 
            backgroundColor: '#D32F2F',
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
                <p>
                  Welcome! You are now logged in (User:{" "}
                  {isSyncingProfile && !currentUser.username ? "Loading user..." : (currentUser.username || currentUser.email)}
                  ).
                </p>
                <button 
                  onClick={async () => {
                    await logout();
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
