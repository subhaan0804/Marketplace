import { useState, useEffect } from 'react';
import './App.css';
import { AuthContainer } from './components/auth';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import Navbar from './components/Navbar/Navbar';

function App() {
  const [skipAuth, setSkipAuth] = useState(false);
  const { currentUser, logout, loading, processUserError, isSyncingProfile, clearProcessUserError } = useAuth();
  const toast = useToast();

  const handleSkipAuth = () => {
    setSkipAuth(true);
    toast.info('Browsing as a guest');
  };

  const authenticated = !!currentUser;
  if (loading) {
    return <div>Loading...</div>;
  }  // Show error toast if there's a process user error
  useEffect(() => {
    if (processUserError) {
      toast.error(`${processUserError}`);
      // Clear the error after showing it to prevent infinite loops
      clearProcessUserError();
    }
  }, [processUserError, toast, clearProcessUserError]);

  return (
      <div className="app">
        <Navbar />
        {authenticated || skipAuth ? (
          <div>
            <h1>My Marketplace App</h1>
            {authenticated ? (
              <>                <p>
                  Welcome! You are now logged in (User:{" "}
                  {isSyncingProfile && !currentUser.username ? "Loading user..." : (currentUser.username || currentUser.email)}
                  ).
                </p>                <button 
                  onClick={async () => {
                    await logout();
                    if (skipAuth) setSkipAuth(false);
                    toast.success('Logged out successfully');
                  }} 
                  className="logout-button"
                >
                  Sign Out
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
