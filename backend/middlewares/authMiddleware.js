const admin = require("../config/firebaseAdmin");

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(403).json({ error: "Unauthorized. No token provided or token is malformed." });
  }

  const idToken = authHeader.split(" ")[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    
    try {
      await admin.auth().getUser(decodedToken.uid);
      req.user = decodedToken; 
      next();
    } catch (userLookupError) {
      if (userLookupError.code === 'auth/user-not-found') {
        console.error('User from token not found in Firebase Auth, UID:', decodedToken.uid, '. Token was otherwise valid.');
        return res.status(401).json({ 
          error: "Unauthorized. User associated with this token no longer exists.", 
          code: "AUTH_USER_NOT_FOUND" 
        });
      }
      console.error('Error fetching user details from Firebase Auth during token verification:', userLookupError);
      return res.status(500).json({ error: "Internal server error while verifying user status." });
    }
  } catch (error) {
    console.error("Error verifying Firebase ID token:", error);
    res.status(401).json({ error: "Unauthorized. Invalid or expired token." });
  }
};

module.exports = verifyToken;
