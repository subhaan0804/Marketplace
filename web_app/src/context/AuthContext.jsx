/**
 * AuthContext - Centralized Authentication Management
 * 
 * This context manages the complete authentication flow for the application:
 * 
 * ARCHITECTURE:
 * 1. Firebase Auth handles user authentication (login/signup/logout)
 * 2. Backend database stores additional user profile data
 * 3. Profile synchronization ensures both systems stay in sync
 * 
 * KEY CONCEPTS:
 * - pendingProfileData: Temporary storage for signup data until user is created
 * - synchronizeUserProfile: Syncs Firebase user data with backend database
 * - justSignedUpUidRef: Prevents duplicate API calls for the same signup
 * 
 * FLOW:
 * 1. User signs up → data stored in pendingProfileData
 * 2. Firebase creates user → onAuthStateChanged triggers
 * 3. Profile data sent to backend via /process-user endpoint
 * 4. User is fully set up in both Firebase and backend
 */

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail, 
  signInWithPopup
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebaseClient';
import { setAuthToken as storeTokenGlobally } from '../config/tokenManager';
import axiosInstance from '../config/axios';
import { API_ENDPOINTS } from '../config/api';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  // Core authentication state
  const [currentUser, setCurrentUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Profile synchronization state
  const [pendingProfileData, setPendingProfileData] = useState(null);
  const [processUserError, setProcessUserError] = useState(null);
  
  // Tracking refs to prevent duplicate API calls
  const justSignedUpUidRef = useRef(null);
  const pendingProfileDataRef = useRef(null);

  const synchronizeUserProfile = useCallback(async (user, additionalData) => {
    if (!user) return;
    
    setProcessUserError(null);
    
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.AUTH.PROCESS_USER, additionalData || {});
      if (response.data && response.data.user) {
        setCurrentUser(prevUser => ({
          ...prevUser, 
          ...response.data.user 
        }));
      }
    } catch (error) {
      console.error('Error synchronizing user profile:', error.response?.data || error.message);
      
      // Handle case where user was deleted from Firebase Auth
      if (error.response?.data?.code === 'AUTH_USER_NOT_FOUND') {
        console.warn('User not found in Firebase Auth. Forcing logout.');
        try {
          await signOut(auth);
        } catch (signOutError) {
          console.error('Error during forced signOut:', signOutError);
        }
        return;
      }
      
      // Handle other synchronization errors
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          'An unexpected error occurred while synchronizing your profile.';
      setProcessUserError(`Error synchronizing profile: ${errorMessage}`);
    }
  }, []);

  useEffect(() => {
    pendingProfileDataRef.current = pendingProfileData;
  }, [pendingProfileData]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setProcessUserError(null);
        setCurrentUser(user); 
        
        const token = await user.getIdToken();
        setAuthToken(token);
        storeTokenGlobally(token);

        if (justSignedUpUidRef.current === user.uid) {
          // User processing was initiated by a direct call (e.g., Google Sign-In or email/password signup).
          // The synchronizeUserProfile call is handled by those functions.
          // We can clear the ref now as its purpose for this auth change is served.
          // justSignedUpUidRef.current = null; // Or clear it after synchronizeUserProfile in the direct call
        } else {
          // This is for returning users or situations where no specific pending data matches
          // (e.g. user was already logged in and refreshed the page)
          await synchronizeUserProfile(user, { email: user.email });
        }
        setLoading(false);
      } else {
        setCurrentUser(null);
        setAuthToken(null);
        storeTokenGlobally(null);
        setPendingProfileData(null);
        pendingProfileDataRef.current = null;
        justSignedUpUidRef.current = null; // Clear ref on sign out
        setLoading(false);
      }
    });
    
    return () => unsubscribe();
  }, [synchronizeUserProfile]);  /**
   * Sign in with email and password
   */
  const login = async (email, password) => {
    // Clear any previous signup tracking since this is a login
    justSignedUpUidRef.current = null;
    return signInWithEmailAndPassword(auth, email, password);
  };

  /**
   * Sign out user from both Firebase and backend
   */
  const logout = async () => {
    // Attempt backend logout (not critical if it fails)
    try {
      await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT);
    } catch (error) {
      console.error('Backend logout failed:', error.response?.data || error.message);
    }
    
    // Firebase logout (main logout mechanism)
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Firebase signOut failed:', error);
      throw error; // Re-throw since this is critical
    }
  };

  /**
   * Create new user account with email/password and additional profile data
   */
  const signup = async (email, password, additionalData) => {
    justSignedUpUidRef.current = null; 
    const profileData = { email, ...additionalData }; 
    setPendingProfileData(profileData);
    pendingProfileDataRef.current = profileData;
    
    // After user is created by Firebase, onAuthStateChanged will trigger.
    // We'll set justSignedUpUidRef there before calling synchronizeUserProfile for new email/password signups.
    const firebaseUserCredential = await createUserWithEmailAndPassword(auth, email, password);
    if (firebaseUserCredential.user) {
      justSignedUpUidRef.current = firebaseUserCredential.user.uid;
      // Use the pendingProfileData that was set
      await synchronizeUserProfile(firebaseUserCredential.user, pendingProfileDataRef.current);
      setPendingProfileData(null); 
      pendingProfileDataRef.current = null;
    }
    return firebaseUserCredential;
  };

  /**
   * Send password reset email
   */
  const sendPasswordReset = async (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  /**
   * Sign in with Google OAuth
   * Handles both new users and returning users differently
   */
  const signInWithGoogle = async () => {
    justSignedUpUidRef.current = null; 

    try {
      const result = await signInWithPopup(auth, googleProvider);
      
      if (!result?.user) {
        throw new Error('Google sign-in succeeded but user object is missing');
      }
      
      const { user } = result;
      
      const googleDisplayName = user.displayName || '';
      const extractedUsername = googleDisplayName.split(' ')[0] || user.email.split('@')[0] || 'User';
      const googlePhotoURL = user.photoURL || null;
      
      const profileDataForBackend = {
        username: extractedUsername,
        photoURL: googlePhotoURL
      };
      
      justSignedUpUidRef.current = user.uid; 
      await synchronizeUserProfile(user, profileDataForBackend);
      
      return result;
      
    } catch (error) {
      console.error("Google sign-in error:", error);
      
      // Provide user-friendly error messages
      const errorMessages = {
        'auth/popup-closed-by-user': "Google sign-in was cancelled.",
        'auth/popup-blocked': "Google sign-in popup was blocked. Please allow popups and try again.",
        'auth/cancelled-popup-request': "Google sign-in was cancelled due to another popup request.",
        'auth/network-request-failed': "Network error during Google sign-in. Please check your connection.",
        'auth/invalid-credential': "Invalid Google credentials. Please try again."
      };
      
      const errorMessage = errorMessages[error.code] || "An unexpected error occurred during Google sign-in.";
      setProcessUserError(errorMessage);
      
      throw error;
    }
  };
  // Context value provided to all components
  const value = {
    // Authentication state
    currentUser,
    authToken,
    isAuthenticated: !!currentUser,
    loading,
    
    // Authentication methods
    login,
    logout,
    signup,
    sendPasswordReset,
    signInWithGoogle,
    
    // Error state
    processUserError,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
