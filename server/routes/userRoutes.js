import { Router } from 'express';
import {
  addAddress,
  getMe,
  updateProfile,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { findUserById } from '../models/userModel.js';

const router = Router();

router.get('/me', authenticate, getMe);
router.put('/me', authenticate, updateProfile);
router.post('/me/addresses', authenticate, addAddress);

// Public campus seller summary (never exposes email, phone, or password_hash)
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const user = await findUserById(req.params.id);
    if (!user) {
      throw new AppError('User not found.', 404);
    }
    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        college: user.college,
        degree: user.degree,
        academicYear: user.academicYear,
        studentVerified: user.studentVerified,
        createdAt: user.createdAt,
      },
    });
  })
);

export default router;
