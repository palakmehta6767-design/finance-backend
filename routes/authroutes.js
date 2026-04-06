const router = require("express").Router();
const authController = require("../controllers/authController");
const { validateSignup, validateLogin } = require("../middleware/validationMiddleware");

// Signup
router.post("/signup", validateSignup, authController.signup);

// Login
router.post("/login", validateLogin, authController.login);

module.exports = router;
