const authService = require("../services/authService");
const admin = require("../config/firebaseAdmin");

// This new function will handle creating/updating user profiles in the backend
// after Firebase authentication has been successful on the client-side.
// It relies on authMiddleware to verify the Firebase ID token and attach user info to req.user.
const processFirebaseUser = async (req, res) => {
  // req.user is populated by authMiddleware with decoded token data (uid, email, name, picture etc.)
  const firebaseUser = req.user; 
  // Additional profile data (like username, phoneno) might be sent in the body,
  // especially after a new user signs up on the client.
  const { username, phoneno, email } = req.body; // email from body might be used if not in token or to confirm

  if (!firebaseUser || !firebaseUser.uid) {
    return res.status(400).json({ error: "User information from token is missing." });
  }

  try {
    const userProfileData = {
      uid: firebaseUser.uid,
      email: firebaseUser.email || email, // Prefer email from token, fallback to body
      name: firebaseUser.name, // From token (e.g., Google display name)
      picture: firebaseUser.picture, // From token
      username: username || firebaseUser.name, // Use provided username, fallback to name from token
      phoneNumber: phoneno, // From body
    };

    // Use the service to find or create the user profile in Firestore
    const userProfile = await authService.findOrCreateUserProfile(userProfileData);

    // Respond with the user profile from your database
    // You might also want to generate a session token or JWT for your backend if needed,
    // but for now, we're relying on Firebase ID tokens for auth.
    res.status(200).json({ 
      message: "User processed successfully.", 
      user: userProfile 
    });

  } catch (error) {
    console.error("Error processing Firebase user:", error);
    res.status(500).json({ error: "Failed to process user.", details: error.message });
  }
};

const logout = async (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    // If client-side Firebase sign-out is the primary mechanism, 
    // this endpoint might become optional or just log the attempt.
    // For now, we keep token revocation.
    return res.status(400).json({ error: "Authorization token missing or malformed." });
  }

  const idToken = authHeader.split(" ")[1];
  try {
    // Verify the token first to ensure it's valid before attempting to revoke
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    // Revoke refresh tokens to invalidate the session on Firebase side from server.
    // This is a strong measure. Client also calls signOut().
    await admin.auth().revokeRefreshTokens(decodedToken.sub); // decodedToken.sub is the user UID
    res.status(200).json({ message: "Logout successful, refresh tokens revoked." });
  } catch (error) {
    console.error("Logout error:", error);
    // If token is already expired or invalid, revocation might fail or be unnecessary.
    if (error.code === 'auth/id-token-revoked' || error.code === 'auth/invalid-id-token') {
        return res.status(400).json({ error: "Invalid or revoked token provided." });
    }
    res.status(500).json({ error: "Logout failed.", details: error.message });
  }
};

module.exports = {
  processFirebaseUser, // New handler
  logout,
};


