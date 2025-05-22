const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.post("/logout", authController.logout);
router.post("/google-login", authController.googleLogin);
router.post("/reset-password", authController.resetPassword);

module.exports = router;
