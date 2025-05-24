const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const verifyToken = require("../middlewares/authMiddleware");

router.post("/logout", authController.logout);
router.post("/reset-password", authController.resetPassword);
router.post("/process-user", verifyToken, authController.processFirebaseUser);

module.exports = router;
