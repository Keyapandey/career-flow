const express = require("express");
const auth = require("../middleware/auth");
const { signup, login, changePassword } = require("../controllers/authController");
const {
    changePasswordLimiter,
    loginLimiter,
    signupLimiter
} = require("../middleware/authRateLimit");

const router = express.Router();

router.post("/signup", signupLimiter, signup);
router.post("/login", loginLimiter, login);
router.put("/password", changePasswordLimiter, auth, changePassword);

module.exports = router;