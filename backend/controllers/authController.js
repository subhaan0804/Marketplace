const authService = require("../services/authService");
const admin = require("../config/firebaseAdmin");


const signup = async (req, res) => {
  const { username,email, password, reenter_password, phoneno } = req.body;

    // Add the password confirmation check here
    if (password !== reenter_password) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }
    
    // Basic validation for required fields
    if (!username || !email || !password || !phoneno) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

  try {
    console.log(`Signup with email: ${email} and password: ${password}`);
    console.log("creating new user...");

    const user = await authService.signupWithEmail(email, password);
    console.log("storing user data in the db...");
    // Firestore reference
    const userDocRef = admin.firestore().collection("users").doc(user.uid);

    // User profile object
    const userProfile = {
      uid: user.uid,
      username: username,
      email: email,
      phoneno: phoneno,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // Save to Firestore
    await userDocRef.set(userProfile);
    console.log("user data saved to db successfully.")

    res.status(201).json({ uid: user.uid, email: user.email });
  } catch (error) {
    let errorMessage = "Signup failed.";
  
    // Firebase-specific error handling
    if (error.code === 'auth/email-already-in-use') {
      errorMessage = "Email is already in use.";
    } else if (error.code === 'auth/invalid-email') {
      errorMessage = "Invalid email format.";
    } else if (error.code === 'auth/invalid-password') {
      errorMessage = "Password must be at least 6 characters.";
    }

  res.status(400).json({ error: errorMessage });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    console.log(`Login with email: ${email} and password: ${password}`);
    const user = await authService.loginWithEmail(email, password);
    const token = await user.getIdToken();
    res.status(200).json({ token, email: user.email });
  } catch (error) {
      let errorMessage = "Login failed.";
      const code = error.response && error.response.data && error.response.data.error && error.response.data.error.message;

      if (code === 'EMAIL_NOT_FOUND') {
        errorMessage = "User not found. Please sign up first.";
      } else if (code === 'INVALID_PASSWORD') {
        errorMessage = "Incorrect password.";
      } else if (code === 'INVALID_EMAIL') {
        errorMessage = "Email format is invalid.";
      } else if (code === 'USER_DISABLED') {
        errorMessage = "This account has been disabled.";
      }
      res.status(401).json({ error: errorMessage })
    }
};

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

const googleLogin = async (req, res) => {
  const { idToken } = req.body;

  if (!idToken) {
    return res.status(400).json({ error: "Missing ID token." });
  }

  try {
    const { uid, email, name, picture } = await authService.loginWithGoogle(idToken);

    // Check if user exists in Firestore
    const userRef = admin.firestore().collection("users").doc(uid);
    const doc = await userRef.get();

    // If user doesn't exist, create profile
    if (!doc.exists) {
      await userRef.set({
        uid,
        email,
        username: name,
        avatar: picture,
        provider: "google",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    res.status(200).json({ message: "Login successful", uid, email });
  } catch (error) {
    console.error("Google login error:", error.message);
    res.status(401).json({ error: "Invalid ID token or login failed." });
  }
};

const resetPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  try {
    const result = await authService.sendPasswordReset(email);

    if (result.success) {
      res.status(200).json({ message: result.message });
    } else {
      res.status(400).json({ error: result.message });
    }
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  signup,
  login,
  logout,
  googleLogin,
  resetPassword
};


