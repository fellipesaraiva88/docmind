const express = require('express');
const passport = require('passport');
const authController = require('./auth.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { extractTenant } = require('../../middleware/tenant.middleware');
const { authRateLimiter } = require('../../middleware/rateLimit.middleware');

const router = express.Router();

// Apply tenant extraction to public routes
router.use(extractTenant);

// Public routes (with auth rate limiting)
router.post('/register', authRateLimiter, authController.register);
router.post('/login', authRateLimiter, authController.login);
router.post('/refresh', authController.refreshToken);
router.post('/forgot-password', authRateLimiter, authController.forgotPassword);
router.post('/reset-password', authRateLimiter, authController.resetPassword);

// Google OAuth routes
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email'],
  session: false,
}));

router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/login' }),
  authController.googleCallback
);

// Protected routes
router.get('/me', authenticate, authController.getProfile);
router.put('/me', authenticate, authController.updateProfile);
router.put('/me/password', authenticate, authController.changePassword);

module.exports = router;
