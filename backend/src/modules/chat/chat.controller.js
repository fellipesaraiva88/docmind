const chatService = require('./chat.service');
const conversationService = require('./conversation.service');

class ChatController {
  // Conversations
  async listConversations(req, res, next) {
    try {
      const result = await conversationService.list(req.user.id, req.user.tenant_id, req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getConversation(req, res, next) {
    try {
      const result = await conversationService.getById(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async createConversation(req, res, next) {
    try {
      const { agentId } = req.body;
      const result = await conversationService.create(req.user.id, req.user.tenant_id, agentId);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateConversation(req, res, next) {
    try {
      const result = await conversationService.update(req.params.id, req.user.id, req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteConversation(req, res, next) {
    try {
      const result = await conversationService.delete(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  // Messages
  async sendMessage(req, res, next) {
    try {
      const { content } = req.body;
      const result = await chatService.sendMessage(req.params.id, req.user.id, content);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async regenerateMessage(req, res, next) {
    try {
      const result = await chatService.regenerate(req.params.id, req.params.messageId, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async pinMessage(req, res, next) {
    try {
      const { pinned } = req.body;
      const result = await chatService.pinMessage(req.params.messageId, req.user.id, pinned);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async editMessage(req, res, next) {
    try {
      const { content } = req.body;
      const result = await chatService.editMessage(req.params.messageId, req.user.id, content);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  // Sharing
  async shareConversation(req, res, next) {
    try {
      const result = await conversationService.share(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async unshareConversation(req, res, next) {
    try {
      const result = await conversationService.unshare(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getSharedConversation(req, res, next) {
    try {
      const result = await conversationService.getShared(req.params.token);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  // Export
  async exportConversation(req, res, next) {
    try {
      const format = req.query.format || 'json';
      const result = await conversationService.export(req.params.id, req.user.id, format);

      res.setHeader('Content-Type', result.mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
      res.send(result.content);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ChatController();
