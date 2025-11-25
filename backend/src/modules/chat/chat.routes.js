const express = require('express');
const chatController = require('./chat.controller');
const { authenticate, optionalAuth } = require('../../middleware/auth.middleware');
const { aiRateLimiter } = require('../../middleware/rateLimit.middleware');

const router = express.Router();

// Public route for shared conversations
router.get('/shared/:token', chatController.getSharedConversation);

// Protected routes
router.use(authenticate);

// Conversations
router.get('/', chatController.listConversations);
router.post('/', chatController.createConversation);
router.get('/:id', chatController.getConversation);
router.put('/:id', chatController.updateConversation);
router.delete('/:id', chatController.deleteConversation);

// Messages (with AI rate limiting)
router.post('/:id/messages', aiRateLimiter, chatController.sendMessage);
router.post('/:id/messages/:messageId/regenerate', aiRateLimiter, chatController.regenerateMessage);
router.put('/messages/:messageId/pin', chatController.pinMessage);
router.put('/messages/:messageId', chatController.editMessage);

// Sharing
router.post('/:id/share', chatController.shareConversation);
router.delete('/:id/share', chatController.unshareConversation);

// Export
router.get('/:id/export', chatController.exportConversation);

module.exports = router;
