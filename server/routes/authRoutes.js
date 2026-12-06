import { Router } from 'express';
import {
  addAddress,
  getMe,
  login,
  register,
  updateProfile,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, getMe);
router.put('/me', authenticate, updateProfile);
router.post('/me/addresses', authenticate, addAddress);

export default router;
