import express from 'express';
const router = express.Router();
import authController from '../controllers/authController.js';
import { validateSignup, validateLogin  } from '../middleware/validationMiddleware.js';

// Signup
router.post("/signup", validateSignup, authController.signup);

// Login
router.post("/login", validateLogin, authController.login);

export default router;;
