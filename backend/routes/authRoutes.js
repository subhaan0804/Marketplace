const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const verifyToken = require("../middlewares/authMiddleware"); // Import verifyToken middleware

router.post("/logout", authController.logout);
router.post("/reset-password", authController.resetPassword);

// Route for processing Firebase user (e.g., after client-side Firebase login/signup)
// This route expects a Firebase ID token in the Authorization header
router.post("/process-user", verifyToken, authController.processFirebaseUser);

module.exports = router;
