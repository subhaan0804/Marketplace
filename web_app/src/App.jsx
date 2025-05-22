import { useState } from 'react';
import './App.css';
import AuthContainer from './components/auth/AuthContainer';

function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [skipAuth, setSkipAuth] = useState(false);

  // Function to handle successful authentication
  const handleAuthenticated = () => {
    setAuthenticated(true);
  };
  
  // Function to handle skipping authentication
  const handleSkipAuth = () => {
    setSkipAuth(true);
  };

  return (
    <div className="app">
      {authenticated || skipAuth ? (
        <div>
          <h1>My Marketplace App</h1>
          {authenticated ? (
            <>
              <p>Welcome! You are now logged in.</p>
              <button onClick={() => setAuthenticated(false)} className="logout-button">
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
          onAuthenticated={handleAuthenticated}
          onSkipAuth={handleSkipAuth} 
        />
      )}
    </div>
  );
}

export default App
