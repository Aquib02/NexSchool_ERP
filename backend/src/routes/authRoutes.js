import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as authController from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  validateLoginInput,
  validatePasswordChange,
  validateForgotPassword,
  validateResetPassword,
} from '../validators/authValidator.js';

const router = Router();

// Rate limit login endpoint to protect against brute-force attacks
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // max 20 requests per IP per window
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many login attempts from this IP. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limit refresh endpoint to prevent token-refresh abuse
const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many token refresh attempts. Please try again shortly.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/login', loginLimiter, validateLoginInput, authController.login);
router.post('/refresh', refreshLimiter, authController.refreshToken);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);
router.put('/profile', authenticate, authController.updateProfile);
router.put('/change-password', authenticate, validatePasswordChange, authController.changePassword);
router.post('/send-otp', authController.sendPasswordOtp);
router.post('/verify-otp', authController.verifyPasswordOtp);
router.post('/forgot-password', validateForgotPassword, authController.forgotPassword);
router.post('/reset-password/:token', validateResetPassword, authController.resetPassword);

export default router;
