const admin = require("../config/firebaseAdmin");

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(403).json({ error: "Unauthorized. No token provided or token is malformed." });
  }

  const idToken = authHeader.split(" ")[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    
    // Additional check: Verify the user still exists in Firebase Authentication
    try {
      await admin.auth().getUser(decodedToken.uid);
      // User exists in Firebase Auth, proceed
      req.user = decodedToken; // Attach decoded token (includes uid, email, etc.) to request object
      next();
    } catch (userLookupError) {
      if (userLookupError.code === 'auth/user-not-found') {
        console.error('User from token not found in Firebase Auth, UID:', decodedToken.uid, '. Token was otherwise valid.');
        // This means the user was deleted from Firebase Auth after the token was issued.
        return res.status(401).json({ 
          error: "Unauthorized. User associated with this token no longer exists.", 
          code: "AUTH_USER_NOT_FOUND" 
        });
      }
      // For other errors during the getUser lookup
      console.error('Error fetching user details from Firebase Auth during token verification:', userLookupError);
      return res.status(500).json({ error: "Internal server error while verifying user status." });
    }
  } catch (error) {
    console.error("Error verifying Firebase ID token:", error);
    // Provide a more generic error message to the client for security.
    // Specific error codes (e.g., 'auth/id-token-expired') can be logged for debugging.
    res.status(401).json({ error: "Unauthorized. Invalid or expired token." });
  }
};

module.exports = verifyToken;
