const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const verifyToken = require('../middlewares/authMiddleware'); // Import the auth middleware

// This route will be used after client-side Firebase signup/login.
// The client sends the Firebase ID token, which is verified by `verifyToken` middleware.
// `authController.processFirebaseUser` then creates/updates the user profile in the backend database.
router.post("/process-user", verifyToken, authController.processFirebaseUser);

// Logout route can remain, it uses the token to revoke Firebase refresh tokens.
// It should also be protected by verifyToken to ensure a valid token is passed for revocation.
router.post("/logout", verifyToken, authController.logout);

module.exports = router;
