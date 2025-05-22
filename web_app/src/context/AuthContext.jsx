import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'; // Added useRef
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail 
} from 'firebase/auth';
import { auth } from '../config/firebaseClient';
import { setAuthToken as storeTokenGlobally } from '../config/tokenManager';
import axiosInstance from '../config/axios';
import { API_ENDPOINTS } from '../config/api';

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
  const [pendingProfileData, setPendingProfileData] = useState(null);
  const justSignedUpUidRef = useRef(null); // Ref to track UID of user being signed up

  const callProcessUserEndpoint = useCallback(async (user, additionalData) => {
    if (!user) return;
    try {
      console.log('Calling /process-user with data:', additionalData);
      const response = await axiosInstance.post(API_ENDPOINTS.AUTH.PROCESS_USER, additionalData || {});
      console.log('Backend /process-user response:', response.data);
      // Optionally, update local user state with profile data from your backend
      // For example, if your backend returns the full user profile:
      // setCurrentUser(prevUser => ({ ...prevUser, ...response.data.user }));
    } catch (error) {
      console.error('Error calling /process-user:', error.response?.data || error.message);
      // Handle error appropriately, maybe set an error state
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        const token = await user.getIdToken();
        setAuthToken(token);
        storeTokenGlobally(token);

        // Determine the state of the user authentication/signup process
        const isNewSignupBeingProcessed = pendingProfileData && pendingProfileData.email === user.email;
        // Check if the current user's UID matches the UID stored in justSignedUpUidRef
        const hasJustSignedUpAndProcessedByThisClient = justSignedUpUidRef.current === user.uid;

        if (isNewSignupBeingProcessed) {
          // This is the initial processing for a new signup, triggered by pendingProfileData
          console.log("AuthContext: Processing signup for", user.email, "with pending data. UID:", user.uid);
          justSignedUpUidRef.current = user.uid; // Mark this UID as having completed signup processing via this client
          await callProcessUserEndpoint(user, pendingProfileData);
          setPendingProfileData(null); // Clear pending data AFTER successful call
        } else if (hasJustSignedUpAndProcessedByThisClient) {
          // The user's signup was recently processed by this client instance (pendingProfileData is now null).
          // This handles subsequent onAuthStateChanged events immediately after the initial signup processing.
          // We don't need to call /process-user again for these events.
          console.log("AuthContext: Recognized recently signed-up user", user.email, "UID:", user.uid, ". Skipping /process-user call.");
          // We DO NOT nullify justSignedUpUidRef.current here.
          // It will be nulled on an explicit login() call or logout(), or if the component unmounts and remounts.
        } else {
          // This is a standard login, token refresh, or a user who was already logged in
          // and whose signup wasn't processed in this current session by this client (e.g., user refreshed page, or it's an explicit login).
          // An explicit login() call would have nulled justSignedUpUidRef.current.
          console.log("AuthContext: Processing login/refresh for", user.email, "UID:", user.uid);
          await callProcessUserEndpoint(user, { email: user.email }); // Send basic data (e.g., email for identification)
        }
        setLoading(false);
      } else {
        // User is null (logged out)
        setCurrentUser(null);
        setAuthToken(null);
        storeTokenGlobally(null);
        setPendingProfileData(null); // Clear any pending data
        justSignedUpUidRef.current = null; // Reset ref on logout
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [callProcessUserEndpoint, pendingProfileData]); // pendingProfileData is a key reactive dependency.

  const login = async (email, password) => {
    justSignedUpUidRef.current = null; // Crucial: Clear any "just signed up" marker before a new login attempt
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    try {
      // Attempt to call the backend logout endpoint first.
      // This is useful for server-side session invalidation if needed (e.g., revoking refresh tokens).
      await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT);
      console.log('Backend logout successful or handled.');
    } catch (error) {
      // Log the error but don't let it block client-side Firebase sign-out.
      // The backend might error if the token is already invalid or the user session is gone,
      // which is acceptable if we are proceeding to sign out on the client anyway.
      console.error('Backend logout failed or was not strictly necessary:', error.response?.data || error.message);
    }
    
    try {
      // Always attempt to sign out from Firebase on the client.
      // This is the most critical step for client-side state.
      await signOut(auth); // Ensure this is awaited
      console.log('Firebase client signOut successful.');
      // onAuthStateChanged will handle clearing currentUser, authToken, and global token storage.
    } catch (error) {
      console.error('Firebase client signOut failed:', error);
      // Handle client-side signOut error if necessary, though it's less common.
    }
  };

  // Modified signup to accept additionalData
  const signup = async (email, password, additionalData) => {
    // Store additional data to be sent after Firebase user creation
    // Note: An explicit login attempt later will clear justSignedUpUidRef.
    // If a user signs up, then immediately tries to sign up again without logging out,
    // pendingProfileData will be reset, and the flow should handle it.
    setPendingProfileData({ email, ...additionalData }); 
    // justSignedUpUidRef will be set inside onAuthStateChanged when the new user appears and is processed
    return createUserWithEmailAndPassword(auth, email, password);
  };

  // Function to send password reset email
  const sendPasswordReset = async (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  const value = {
    currentUser,
    authToken,
    isAuthenticated: !!currentUser,
    login,
    logout,
    signup,
    sendPasswordReset,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
