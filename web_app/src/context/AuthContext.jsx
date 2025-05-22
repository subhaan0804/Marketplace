import { createContext, useContext, useState, useEffect } from 'react';

// Create the authentication context
const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => {
  return useContext(AuthContext);
};

// Provider component for the auth context
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // This effect will run when the component mounts to check for existing session
  useEffect(() => {
    // Check localStorage for existing auth data
    const storedUser = localStorage.getItem('authUser');
    const storedToken = localStorage.getItem('authToken');
    
    if (storedUser && storedToken) {
      setCurrentUser(JSON.parse(storedUser));
      setAuthToken(storedToken);
    }
    
    setLoading(false);
  }, []);
  // Function to handle user login
  const login = (userData) => {
    const user = {
      uid: userData.uid,
      email: userData.email,
      username: userData.username || '',
      // Add any other user properties you want to store
    };
    const token = userData.token || '';
    
    setCurrentUser(user);
    setAuthToken(token);
    
    // Save to localStorage
    localStorage.setItem('authUser', JSON.stringify(user));
    localStorage.setItem('authToken', token);
    
    return user;
  };

  // Function to handle user logout
  const logout = () => {
    setCurrentUser(null);
    setAuthToken(null);
    
    // Clear localStorage
    localStorage.removeItem('authUser');
    localStorage.removeItem('authToken');
  };

  // Create the value object to be provided to consumers
  const value = {
    currentUser,
    authToken,
    isAuthenticated: !!currentUser,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
