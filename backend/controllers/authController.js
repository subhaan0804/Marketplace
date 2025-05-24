const authService = require("../services/authService");
const admin = require("../config/firebaseAdmin");


const logout = async (req, res) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(400).json({ error: "Authorization token missing" });
    }
  
    const idToken = authHeader.split(" ")[1];
    // console.log("Token received(logout):", idToken);
    try {
      const decodedToken = await admin.auth().verifyIdToken(idToken);
      await admin.auth().revokeRefreshTokens(decodedToken.sub);  // user UID
      res.status(200).json({ message: "Logout successful, token revoked." });
    } catch (error) {
      res.status(500).json({ error: "Logout failed", details: error.message });
    }
};

const resetPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  try {
    // Direct implementation using Admin SDK for sending password reset email:
    await admin.auth().generatePasswordResetLink(email);
    res.status(200).json({ message: "Password reset email sent successfully. Please check your inbox." });
  } catch (error) {
    console.error("Error sending password reset email:", error);
    let errorMessage = "Failed to send password reset email.";
    if (error.code === 'auth/user-not-found') {
      errorMessage = "No user found with this email address.";
    }
    res.status(500).json({ error: errorMessage, details: error.message });
  }
};

const processFirebaseUser = async (req, res) => {
  // req.user should be populated by the verifyToken middleware
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized. User information not available." });
  }
  console.log("=== DEBUGGING PROCESS USER ENDPOINT ===");
  console.log("req.user (from JWT token):", req.user);
  console.log("req.body (from request body):", req.body);

  const { uid, email, name, picture, phone_number } = req.user; // Extract relevant fields from decoded token
  
  // Extract additional data from request body (sent from frontend)
  const { username, phoneno, phoneNumber, email: bodyEmail } = req.body;
  
  console.log("Extracted from JWT token:");
  console.log("- UID:", uid);
  console.log("- Email:", email);
  console.log("- Name:", name, "(undefined for email/password signup - this is normal)");
  console.log("- Picture:", picture, "(undefined for email/password signup - this is normal)");
  console.log("- Phone Number:", phone_number, "(undefined for email/password signup - this is normal)");
  
  console.log("Extracted from request body:");
  console.log("- Username:", username);
  console.log("- phoneno:", phoneno);
  console.log("- phoneNumber:", phoneNumber);
  console.log("- Email from body:", bodyEmail);
    try {
    // Determine if this is a social login (has name/picture) or email/password signup
    const isSocialLogin = !!(name || picture);
    console.log("Is social login:", isSocialLogin);

    const userProfileData = {
      uid,
      email: email || bodyEmail, // Use email from JWT first, then from body
      name: name || username, // For social login use 'name', for email/password use 'username'
      picture: picture || null, // Only available for social logins
      phoneNumber: phone_number || phoneno || phoneNumber, // Try all possible phone number fields
      username: username || name, // For email/password use 'username', for social login could use 'name'
      // Add metadata to help distinguish login types
      loginType: isSocialLogin ? 'social' : 'email_password'
    };
    
    console.log("Final userProfileData being sent to service:", userProfileData);
    const userProfile = await authService.findOrCreateUserProfile(userProfileData);
    
    res.status(200).json({ 
      message: "User processed successfully.", 
      user: userProfile 
    });
  } catch (error) {
    console.error("Error processing Firebase user:", error);
    res.status(500).json({ error: "Failed to process user.", details: error.message });
  }
};

module.exports = {
  logout,
  resetPassword,
  processFirebaseUser
};


