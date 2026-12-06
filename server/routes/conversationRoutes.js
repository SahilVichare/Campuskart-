import { Router } from 'express';
import {
  getConversationMessages,
  getConversations,
  reportChat,
  sendMessage,
  startOrGetConversation,
  toggleBlock,
} from '../controllers/conversationController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', getConversations);
router.post('/', startOrGetConversation);
router.get('/:conversationId', getConversationMessages);
router.post('/:conversationId/messages', sendMessage);
router.patch('/:conversationId/block', toggleBlock);
router.patch('/:conversationId/report', reportChat);

export default router;
