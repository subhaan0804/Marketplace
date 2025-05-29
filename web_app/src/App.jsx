import { useState, useEffect } from 'react';
import './App.css';
import { AuthContainer } from './components/auth';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import Navbar from './components/Navbar/Navbar';
import CategoryBar from './components/CategoryBar';

function App() {
  const [skipAuth, setSkipAuth] = useState(false);
  const { currentUser, loading, processUserError, clearProcessUserError } = useAuth();
  const toast = useToast();

  const handleSkipAuth = () => {
    setSkipAuth(true);
    toast.info('Browsing as a guest');
  };

  // Show error toast if there's a process user error
  useEffect(() => {
    if (processUserError) {
      toast.error(`${processUserError}`);
      clearProcessUserError();
    }
  }, [processUserError, toast, clearProcessUserError]);

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  // Check if user is authenticated or skipped auth
  const authenticated = !!currentUser;
  const showMainContent = authenticated || skipAuth;
  return (
    <div className="app">
      <Navbar />
      {showMainContent && <CategoryBar />}
      {showMainContent ? (
        <div className="main-content">
          {/* Your main application pages will be added here */}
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
