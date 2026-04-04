import { Router } from 'express';
import * as authController from '../controllers/authController';
import * as authMiddleware from '../middleware/authMiddleware';

const router = Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh', authController.refreshToken);
router.post('/logout', authController.logout);
router.get('/me', authMiddleware.protect, authController.getMe);

export default router;