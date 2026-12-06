import { Router } from 'express';
import {
  getConversationMessages,
  sendMessage,
} from '../controllers/conversationController.js';
import { authenticate } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

router.use(authenticate);

router.get('/:conversationId', getConversationMessages);
router.post('/', (req, res, next) => {
  if (!req.body?.conversationId) {
    return next(new AppError('conversationId is required.', 400));
  }
  req.params.conversationId = String(req.body.conversationId);
  return sendMessage(req, res, next);
});

export default router;
