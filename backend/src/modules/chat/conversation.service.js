const { v4: uuidv4 } = require('uuid');
const { query } = require('../../config/database');
const { NotFoundError, ForbiddenError } = require('../../middleware/errorHandler.middleware');
const { paginate, paginatedResponse } = require('../../utils/pagination.utils');
const agentsService = require('../agents/agents.service');

class ConversationService {
  async list(userId, tenantId, queryParams) {
    const { page, limit, offset } = paginate(queryParams);
    const { agentId, search, isPinned } = queryParams;

    let whereConditions = ['c.user_id = $1', 'c.tenant_id = $2', 'c.deleted_at IS NULL'];
    let params = [userId, tenantId];
    let paramIndex = 3;

    if (agentId) {
      whereConditions.push(`c.agent_id = $${paramIndex++}`);
      params.push(agentId);
    }

    if (search) {
      whereConditions.push(`(c.title ILIKE $${paramIndex} OR EXISTS (
        SELECT 1 FROM messages WHERE conversation_id = c.id AND content ILIKE $${paramIndex}
      ))`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (isPinned !== undefined) {
      whereConditions.push(`c.is_pinned = $${paramIndex++}`);
      params.push(isPinned === 'true');
    }

    const whereClause = whereConditions.join(' AND ');

    const countResult = await query(
      `SELECT COUNT(*) FROM conversations c WHERE ${whereClause}`,
      params
    );

    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      `SELECT c.*, a.title as agent_title, a.icon as agent_icon,
              (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
              (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id) as message_count
       FROM conversations c
       LEFT JOIN agents a ON c.agent_id = a.id
       WHERE ${whereClause}
       ORDER BY c.is_pinned DESC, c.updated_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      [...params, limit, offset]
    );

    return paginatedResponse(result.rows, total, { page, limit });
  }

  async getById(conversationId, userId) {
    const result = await query(
      `SELECT c.*, a.title as agent_title, a.icon as agent_icon, a.system_prompt
       FROM conversations c
       LEFT JOIN agents a ON c.agent_id = a.id
       WHERE c.id = $1 AND c.deleted_at IS NULL`,
      [conversationId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Conversation not found');
    }

    const conversation = result.rows[0];

    // Check access
    if (conversation.user_id !== userId && !conversation.is_shared) {
      throw new ForbiddenError('Access denied');
    }

    // Get messages
    const messagesResult = await query(
      `SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC`,
      [conversationId]
    );

    return {
      ...conversation,
      messages: messagesResult.rows,
    };
  }

  async create(userId, tenantId, agentId) {
    // Verify agent access
    await agentsService.getById(agentId, userId);

    // Increment agent usage
    await agentsService.incrementUsage(agentId);

    const result = await query(
      `INSERT INTO conversations (tenant_id, agent_id, user_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [tenantId, agentId, userId]
    );

    return result.rows[0];
  }

  async update(conversationId, userId, data) {
    const { title, isPinned } = data;

    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (title !== undefined) {
      updates.push(`title = $${paramIndex++}`);
      values.push(title);
    }

    if (isPinned !== undefined) {
      updates.push(`is_pinned = $${paramIndex++}`);
      values.push(isPinned);
    }

    if (updates.length === 0) {
      throw new NotFoundError('No fields to update');
    }

    updates.push('updated_at = NOW()');
    values.push(conversationId, userId);

    const result = await query(
      `UPDATE conversations SET ${updates.join(', ')}
       WHERE id = $${paramIndex++} AND user_id = $${paramIndex} AND deleted_at IS NULL
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Conversation not found');
    }

    return result.rows[0];
  }

  async delete(conversationId, userId) {
    const result = await query(
      `UPDATE conversations SET deleted_at = NOW(), updated_at = NOW()
       WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL
       RETURNING *`,
      [conversationId, userId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Conversation not found');
    }

    return { message: 'Conversation deleted' };
  }

  async share(conversationId, userId) {
    const conversation = await query(
      'SELECT * FROM conversations WHERE id = $1 AND user_id = $2',
      [conversationId, userId]
    );

    if (conversation.rows.length === 0) {
      throw new NotFoundError('Conversation not found');
    }

    const shareToken = uuidv4();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await query(
      `UPDATE conversations SET
       share_token = $1,
       share_expires_at = $2,
       is_shared = true,
       updated_at = NOW()
       WHERE id = $3`,
      [shareToken, expiresAt, conversationId]
    );

    return {
      shareToken,
      shareUrl: `${process.env.FRONTEND_URL}/shared/${shareToken}`,
      expiresAt,
    };
  }

  async unshare(conversationId, userId) {
    const result = await query(
      `UPDATE conversations SET
       share_token = NULL,
       share_expires_at = NULL,
       is_shared = false,
       updated_at = NOW()
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [conversationId, userId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Conversation not found');
    }

    return { message: 'Share link revoked' };
  }

  async getShared(shareToken) {
    const result = await query(
      `SELECT c.*, a.title as agent_title, a.icon as agent_icon
       FROM conversations c
       LEFT JOIN agents a ON c.agent_id = a.id
       WHERE c.share_token = $1
       AND c.is_shared = true
       AND (c.share_expires_at IS NULL OR c.share_expires_at > NOW())
       AND c.deleted_at IS NULL`,
      [shareToken]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Shared conversation not found or expired');
    }

    const conversation = result.rows[0];

    // Get messages (read-only)
    const messagesResult = await query(
      'SELECT role, content, created_at FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC',
      [conversation.id]
    );

    return {
      ...conversation,
      messages: messagesResult.rows,
    };
  }

  async export(conversationId, userId, format = 'json') {
    const conversation = await this.getById(conversationId, userId);

    switch (format) {
      case 'txt':
        return this.exportToTxt(conversation);
      case 'json':
      default:
        return this.exportToJson(conversation);
    }
  }

  exportToTxt(conversation) {
    let content = `Conversation: ${conversation.title || 'Untitled'}\n`;
    content += `Agent: ${conversation.agent_title}\n`;
    content += `Date: ${conversation.created_at}\n`;
    content += '='.repeat(50) + '\n\n';

    for (const msg of conversation.messages) {
      const role = msg.role === 'user' ? 'You' : 'Assistant';
      content += `[${role}] (${new Date(msg.created_at).toLocaleString()})\n`;
      content += msg.content + '\n\n';
    }

    return {
      content,
      filename: `conversation-${conversation.id}.txt`,
      mimeType: 'text/plain',
    };
  }

  exportToJson(conversation) {
    const data = {
      id: conversation.id,
      title: conversation.title,
      agent: conversation.agent_title,
      createdAt: conversation.created_at,
      messages: conversation.messages.map(m => ({
        role: m.role,
        content: m.content,
        timestamp: m.created_at,
      })),
    };

    return {
      content: JSON.stringify(data, null, 2),
      filename: `conversation-${conversation.id}.json`,
      mimeType: 'application/json',
    };
  }
}

module.exports = new ConversationService();
