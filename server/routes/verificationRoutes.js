import { Router } from 'express';
import {
  approveVerification,
  getAllVerifications,
  getMyVerification,
  getVerificationDocument,
  rejectVerification,
  submitVerification,
} from '../controllers/verificationController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { uploadVerificationDoc } from '../middleware/upload.js';

const router = Router();

router.use(authenticate);

router.post('/', uploadVerificationDoc.single('document'), submitVerification);
router.get('/me', getMyVerification);

// Admin-only routes
router.get('/', requireAdmin, getAllVerifications);
router.get('/:id/document', requireAdmin, getVerificationDocument);
router.patch('/:id/approve', requireAdmin, approveVerification);
router.patch('/:id/reject', requireAdmin, rejectVerification);

export default router;
