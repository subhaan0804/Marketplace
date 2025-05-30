import { useState, useEffect } from 'react';
import './App.css';
import { AuthContainer } from './components/auth';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import { SearchProvider } from './context/SearchContext';
import SearchInitializer from './components/SearchInitializer';
import Navbar from './components/Navbar/Navbar';
import CategoryBar from './components/CategoryBar';
import SearchResults from './components/Search/SearchResults';

function App() {
  const [showAuth, setShowAuth] = useState(false);
  const { currentUser, loading, processUserError, clearProcessUserError } = useAuth();
  const toast = useToast();

  const handleShowAuth = () => {
    setShowAuth(true);
  };

  const handleHideAuth = () => {
    setShowAuth(false);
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
  
  // Show main content by default, only show auth when explicitly requested and not already authenticated
  const authenticated = !!currentUser;
  const showMainContent = !showAuth || authenticated;
  
  // Automatically hide auth page when user becomes authenticated
  useEffect(() => {
    if (authenticated && showAuth) {
      setShowAuth(false);
    }
  }, [authenticated, showAuth]);
  
  // Automatically hide auth page when user becomes authenticated
  useEffect(() => {
    if (authenticated && showAuth) {
      setShowAuth(false);
    }
  }, [authenticated, showAuth]);
  return (
    <div className={`app ${showMainContent ? 'with-navigation' : 'auth-mode'}`}>
      <SearchProvider>        <SearchInitializer>
          {/* Hide navbar on auth pages */}
          {showMainContent && <Navbar onShowAuth={handleShowAuth} />}
          {showMainContent && <CategoryBar />}
          
          {showMainContent ? (
            <div className="main-content">
              <SearchResults />
              {/* Your other main application pages will be added here */}
            </div>
          ) : (
            <AuthContainer 
              onSkipAuth={handleHideAuth} 
            />
          )}
        </SearchInitializer>
      </SearchProvider>
    </div>
  );
}

export default App
