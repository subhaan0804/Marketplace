import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'; // Added useRef
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail, 
  signInWithPopup // Import signInWithPopup
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebaseClient'; // Import googleProvider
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
  const [processUserError, setProcessUserError] = useState(null); // New state for errors
  const justSignedUpUidRef = useRef(null); // Ref to track UID of user being signed up
  const pendingProfileDataRef = useRef(null); // Ref to reliably track pendingProfileData
  const callProcessUserEndpoint = useCallback(async (user, additionalData) => {
    if (!user) return;
    setProcessUserError(null); // Clear previous errors
    try {
      console.log('=== CALLING /process-user ENDPOINT ===');
      console.log('Firebase user object:', user);
      console.log('Additional data being sent:', additionalData);
      console.log('Request URL:', API_ENDPOINTS.AUTH.PROCESS_USER);
      
      const response = await axiosInstance.post(API_ENDPOINTS.AUTH.PROCESS_USER, additionalData || {});
      console.log('Backend /process-user response:', response.data);
      // Optionally, update local user state with profile data from your backend
      // For example, if your backend returns the full user profile:
      // setCurrentUser(prevUser => ({ ...prevUser, ...response.data.user }));
    } catch (error) {
      console.error('Error calling /process-user:', error.response?.data || error.message);
      if (error.response?.data?.code === 'AUTH_USER_NOT_FOUND') {
        console.warn('User not found in Firebase Auth (likely deleted). Forcing client logout.');
        try {
          await signOut(auth); 
          console.log('Forced client signOut due to AUTH_USER_NOT_FOUND.');
        } catch (signOutError) {
          console.error('Error during forced client signOut:', signOutError);
        }
      } else {
        // Set a user-friendly error message for other errors
        const backendMessage = error.response?.data?.message;
        const backendError = error.response?.data?.error;
        if (backendMessage) {
          setProcessUserError(`Error synchronizing profile: ${backendMessage}`);
        } else if (backendError) {
          setProcessUserError(`Error synchronizing profile: ${backendError}`);
        }
        else {
          setProcessUserError('An unexpected error occurred while synchronizing your profile. Please try again.');        }
      } 
    }
  }, []); // Removed logout from dependencies as we are calling signOut(auth) directly

  // Update the ref whenever pendingProfileData changes
  useEffect(() => {
    pendingProfileDataRef.current = pendingProfileData;
    console.log("AuthContext: pendingProfileDataRef updated to:", pendingProfileData);
  }, [pendingProfileData]);

  useEffect(() => {
    console.log("AuthContext: Setting up onAuthStateChanged listener");
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setProcessUserError(null); // Clear any previous processing error on new auth state
        setCurrentUser(user);
        const token = await user.getIdToken();
        setAuthToken(token);
        storeTokenGlobally(token);        
        
        // Use the ref to get the most current pendingProfileData
        const currentPendingData = pendingProfileDataRef.current;
        
        // Determine the state of the user authentication/signup process
        console.log("AuthContext: ===== onAuthStateChanged FIRED =====");
        console.log("AuthContext: User email:", user.email);
        console.log("AuthContext: User UID:", user.uid);
        console.log("AuthContext: currentPendingData (from ref):", currentPendingData);
        console.log("AuthContext: justSignedUpUidRef.current:", justSignedUpUidRef.current);
        
        const isNewSignupBeingProcessed = currentPendingData && currentPendingData.email === user.email;
        // Check if the current user's UID matches the UID stored in justSignedUpUidRef
        const hasJustSignedUpAndProcessedByThisClient = justSignedUpUidRef.current === user.uid;
        
        console.log("AuthContext: isNewSignupBeingProcessed:", isNewSignupBeingProcessed);
        console.log("AuthContext: hasJustSignedUpAndProcessedByThisClient:", hasJustSignedUpAndProcessedByThisClient);if (isNewSignupBeingProcessed) {
          // This is the initial processing for a new signup, triggered by pendingProfileData
          console.log("AuthContext: ✅ BRANCH: Processing NEW SIGNUP for", user.email, "with pending data. UID:", user.uid);
          console.log("AuthContext: Pending profile data contains:", currentPendingData);
          console.log("AuthContext: Firebase user object contains:", {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            emailVerified: user.emailVerified
          });
          
          justSignedUpUidRef.current = user.uid; // Mark this UID as having completed signup processing via this client
          await callProcessUserEndpoint(user, currentPendingData);
          setPendingProfileData(null); // Clear pending data AFTER successful call
        } else if (hasJustSignedUpAndProcessedByThisClient) {
          // The user's signup was recently processed by this client instance (pendingProfileData is now null).
          // This handles subsequent onAuthStateChanged events immediately after the initial signup processing.
          // We don't need to call /process-user again for these events.
          console.log("AuthContext: ✅ BRANCH: Recognized recently signed-up user", user.email, "UID:", user.uid, ". Skipping /process-user call.");
          // We DO NOT nullify justSignedUpUidRef.current here.
          // It will be nulled on an explicit login() call or logout(), or if the component unmounts and remounts.
        } else {
          // This is a standard login, token refresh, or a user who was already logged in
          // and whose signup wasn't processed in this current session by this client (e.g., user refreshed page, or it's an explicit login).
          // An explicit login() call would have nulled justSignedUpUidRef.current.
          console.log("AuthContext: ✅ BRANCH: Processing LOGIN/REFRESH for", user.email, "UID:", user.uid);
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
    });    return () => unsubscribe();
  }, [callProcessUserEndpoint]); // Remove pendingProfileData from dependencies since we're using ref

  const login = async (email, password) => {
    justSignedUpUidRef.current = null; // Crucial: Clear any "just signed up" marker before a new login attempt
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    try {
      // Attempt to call the backend logout endpoint first.
      await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT);
      console.log('Backend logout successful or handled.');
    } catch (error) {
      console.error('Backend logout failed or was not strictly necessary:', error.response?.data || error.message);
    }
    
    try {
      // Always attempt to sign out from Firebase on the client.
      await signOut(auth); 
      console.log('Firebase client signOut successful.');
    } catch (error) {
      console.error('Firebase client signOut failed:', error);
    }
  };  // Modified signup to accept additionalData
  const signup = async (email, password, additionalData) => {
    // Store additional data to be sent after Firebase user creation
    console.log("AuthContext: 🔥 SIGNUP CALLED with:", { email, additionalData });
    
    // Note: An explicit login attempt later will clear justSignedUpUidRef.
    // If a user signs up, then immediately tries to sign up again without logging out,
    // pendingProfileData will be reset, and the flow should handle it.
    const pendingData = { email, ...additionalData };
    console.log("AuthContext: 🔥 Setting pendingProfileData to:", pendingData);
    setPendingProfileData(pendingData);
    
    // Also update the ref immediately for reliable access
    pendingProfileDataRef.current = pendingData;
    console.log("AuthContext: 🔥 pendingProfileDataRef set to:", pendingProfileDataRef.current);
    
    console.log("AuthContext: 🔥 About to call createUserWithEmailAndPassword");
    // justSignedUpUidRef will be set inside onAuthStateChanged when the new user appears and is processed
    const result = await createUserWithEmailAndPassword(auth, email, password);
    console.log("AuthContext: 🔥 createUserWithEmailAndPassword completed. User UID:", result.user?.uid);
    return result;
  };

  // Function to send password reset email
  const sendPasswordReset = async (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  // Function for Google Sign-In
  const signInWithGoogle = async () => {
    justSignedUpUidRef.current = null; // Clear any "just signed up" marker
    setPendingProfileData(null); // Clear pending profile data as well
    try {
      const result = await signInWithPopup(auth, googleProvider);
      
      // Utilize the userCredential result for better user experience
      if (result?.user) {
        const { user } = result;
        
        console.log("Google sign-in successful:", {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          emailVerified: user.emailVerified,
          isNewUser: result.additionalUserInfo?.isNewUser || false
        });

        // Check if this is a new user (first time signing in with Google)
        const isNewUser = result.additionalUserInfo?.isNewUser;
        if (isNewUser) {
          console.log("New Google user detected. Setting up profile...");
          // For new Google users, we might want to set up additional profile data
          // The onAuthStateChanged listener will handle the user object and call /process-user
        } else {
          console.log("Returning Google user detected. Welcome back!");
        }

        // The credential object contains Google-specific information if needed
        // const credential = GoogleAuthProvider.credentialFromResult(result);
        // const accessToken = credential?.accessToken;
        // console.log("Google access token available:", !!accessToken);
        
        return result;
      } else {
        throw new Error('Google sign-in succeeded but user object is missing');
      }
    } catch (error) {
      // Enhanced error handling for Google sign-in
      console.error("Google sign-in error:", error);
      
      let errorMessage = "An unexpected error occurred during Google sign-in.";
      
      if (error.code === 'auth/popup-closed-by-user') {
        errorMessage = "Google sign-in was cancelled.";
      } else if (error.code === 'auth/popup-blocked') {
        errorMessage = "Google sign-in popup was blocked. Please allow popups and try again.";
      } else if (error.code === 'auth/cancelled-popup-request') {
        errorMessage = "Google sign-in was cancelled due to another popup request.";
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = "Network error during Google sign-in. Please check your connection.";
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = "Invalid Google credentials. Please try again.";
      }
      
      // Set a user-friendly error message
      setProcessUserError(errorMessage);
      throw error; // Re-throw to allow UI to handle it if needed
    }
  };

  const value = {
    currentUser,
    authToken,
    isAuthenticated: !!currentUser,
    login,
    logout,
    signup,
    sendPasswordReset,
    signInWithGoogle, // Add signInWithGoogle to context
    loading,
    processUserError, // Expose the error state
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
