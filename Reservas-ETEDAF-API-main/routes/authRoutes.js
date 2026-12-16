const express = require('express');
const { authenticate, adminOnly } = require('../middleware/authMiddleware');
const { authLimiter, passwordResetLimiter } = require('../middleware/rateLimiters');
const { validate } = require('../middleware/validate');
const {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateUserSchema,
} = require('../validators/schemas');
const {
  loginUser,
  register,
  updateUser,
  forgotPassword,
  resetPassword,
  refreshToken,
  logout,
  getCurrentUser,
} = require('../controllers/authController');

const router = express.Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), loginUser);
router.post(
  '/forgot-password',
  passwordResetLimiter,
  validate(forgotPasswordSchema),
  forgotPassword
);
router.post('/reset-password', passwordResetLimiter, validate(resetPasswordSchema), resetPassword);
router.post('/refresh-token', refreshToken);
router.post('/logout', authenticate, logout);

router.get('/me', authenticate, getCurrentUser);
router.get('/profile', authenticate, (req, res) => {
  res.json({ message: 'Acesso autorizado!', user: req.user });
});
router.put('/update-user', authenticate, adminOnly, validate(updateUserSchema), updateUser);

module.exports = router;
