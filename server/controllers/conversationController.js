import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { requireFields } from '../middleware/validate.js';
import {
  createMessage,
  findOrCreateConversation,
  getConversationById,
  listConversationsForUser,
  reportConversation,
  toggleConversationBlock,
} from '../models/conversationModel.js';
import { getProductById } from '../models/productModel.js';

function assertParticipant(conversation, userId) {
  const uid = String(userId);
  if (conversation.buyerId !== uid && conversation.sellerId !== uid) {
    throw new AppError('You do not have access to this conversation.', 403);
  }
}

export const getConversations = asyncHandler(async (req, res) => {
  const conversations = await listConversationsForUser(req.user.id);
  res.json({ success: true, conversations });
});

export const startOrGetConversation = asyncHandler(async (req, res) => {
  requireFields(req.body, ['productId']);
  const { productId } = req.body;

  const product = await getProductById(productId);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  if (product.seller.id === String(req.user.id)) {
    throw new AppError('You cannot message yourself on your own listing.', 400);
  }

  const conversation = await findOrCreateConversation({
    productId,
    buyerId: req.user.id,
    sellerId: product.seller.id,
  });

  res.status(201).json({ success: true, conversation });
});

export const getConversationMessages = asyncHandler(async (req, res) => {
  const conversation = await getConversationById(req.params.conversationId);
  if (!conversation) {
    throw new AppError('Conversation not found.', 404);
  }
  assertParticipant(conversation, req.user.id);
  res.json({ success: true, conversation });
});

export const sendMessage = asyncHandler(async (req, res) => {
  requireFields(req.body, ['text']);
  const conversation = await getConversationById(req.params.conversationId);
  if (!conversation) {
    throw new AppError('Conversation not found.', 404);
  }
  assertParticipant(conversation, req.user.id);

  if (conversation.blocked) {
    throw new AppError('This conversation is blocked.', 403);
  }

  const message = await createMessage({
    conversationId: conversation.id,
    senderId: req.user.id,
    body: req.body.text,
  });

  res.status(201).json({ success: true, message });
});

export const toggleBlock = asyncHandler(async (req, res) => {
  const conversation = await getConversationById(req.params.conversationId);
  if (!conversation) {
    throw new AppError('Conversation not found.', 404);
  }
  assertParticipant(conversation, req.user.id);

  const updated = await toggleConversationBlock(conversation.id, !conversation.blocked);
  res.json({ success: true, conversation: updated });
});

export const reportChat = asyncHandler(async (req, res) => {
  const conversation = await getConversationById(req.params.conversationId);
  if (!conversation) {
    throw new AppError('Conversation not found.', 404);
  }
  assertParticipant(conversation, req.user.id);

  const updated = await reportConversation(conversation.id);
  res.json({ success: true, conversation: updated });
});
