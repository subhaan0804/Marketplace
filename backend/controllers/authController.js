const authService = require("../services/authService");
const admin = require("../config/firebaseAdmin");


const logout = async (req, res) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(400).json({ error: "Authorization token missing" });
    }
    const idToken = authHeader.split(" ")[1];
    try {
      const decodedToken = await admin.auth().verifyIdToken(idToken);
      await admin.auth().revokeRefreshTokens(decodedToken.sub);
      res.status(200).json({ message: "Logout successful, token revoked." });
    } catch (error) {
      res.status(500).json({ error: "Logout failed", details: error.message });
    }
};

const processFirebaseUser = async (req, res) => {
  const { uid, email, picture: tokenPicture } = req.user; 
  const { username, phoneNumber, photoURL: bodyPhotoURL } = req.body; 

  const finalPhotoURL = bodyPhotoURL || tokenPicture || null;
  const isSocialLogin = tokenPicture !== undefined || bodyPhotoURL !== undefined;

  const userProfileData = {
    uid,
    email,
    picture: finalPhotoURL,
    phoneNumber: phoneNumber || null, 
    username: username || null,
    loginType: isSocialLogin ? 'social' : 'email_password'
  };
  
  try {
    const result = await authService.findOrCreateUserProfile(userProfileData);
    res.status(200).json({ message: "User processed successfully", user: result });
  } catch (error) {
    console.error("Error processing user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


module.exports = {
  logout,
  processFirebaseUser
};


