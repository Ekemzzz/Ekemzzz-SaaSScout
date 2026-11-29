import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { authLimiter, tokenLimiter, resetLimiter } from '../../middleware/rateLimit.js';
import { validateBody } from '../../middleware/validate.js';
import {
  registerSchema,
  loginSchema,
  refreshSchema,
  logoutSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './auth.validation.js';
import * as controller from './auth.controller.js';

const router = Router();

router.post('/register', authLimiter, validateBody(registerSchema), controller.register);
router.post('/login', authLimiter, validateBody(loginSchema), controller.login);
router.post('/refresh', tokenLimiter, validateBody(refreshSchema), controller.refresh);
router.post('/logout', tokenLimiter, validateBody(logoutSchema), controller.logout);
router.post('/forgot-password', resetLimiter, validateBody(forgotPasswordSchema), controller.forgotPassword);
router.post('/reset-password', resetLimiter, validateBody(resetPasswordSchema), controller.resetPassword);
router.get('/me', authenticate, controller.me);

export { router as authRouter };