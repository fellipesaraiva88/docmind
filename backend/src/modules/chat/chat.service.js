const { query } = require('../../config/database');
const { chatCompletion } = require('../../config/openai');
const ragService = require('../knowledge/rag.service');
const agentsService = require('../agents/agents.service');
const { NotFoundError, ForbiddenError } = require('../../middleware/errorHandler.middleware');
const logger = require('../../utils/logger');

const CONTEXT_WINDOW_SIZE = 10; // Last N messages to include

class ChatService {
  async sendMessage(conversationId, userId, content) {
    // Get conversation with agent
    const convResult = await query(
      `SELECT c.*, a.system_prompt, a.model, a.temperature, a.max_tokens, a.behavior_guidelines
       FROM conversations c
       JOIN agents a ON c.agent_id = a.id
       WHERE c.id = $1 AND c.deleted_at IS NULL`,
      [conversationId]
    );

    if (convResult.rows.length === 0) {
      throw new NotFoundError('Conversation not found');
    }

    const conversation = convResult.rows[0];

    if (conversation.user_id !== userId) {
      throw new ForbiddenError('Access denied');
    }

    // Save user message
    const userMessage = await this.saveMessage(conversationId, 'user', content);

    // Get conversation history
    const history = await this.getHistory(conversationId, CONTEXT_WINDOW_SIZE);

    // Get RAG context
    const { context, sources } = await ragService.getContextForQuery(
      conversation.agent_id,
      content
    );

    // Build messages for OpenAI
    const systemPrompt = ragService.buildSystemPromptWithContext(
      conversation.system_prompt || 'You are a helpful AI assistant.',
      context
    );

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content },
    ];

    // Call OpenAI
    const startTime = Date.now();
    const response = await chatCompletion(messages, {
      model: conversation.model,
      temperature: parseFloat(conversation.temperature),
      maxTokens: conversation.max_tokens,
    });
    const latency = Date.now() - startTime;

    // Add source citations if RAG was used
    let assistantContent = response.content;
    if (sources.length > 0) {
      assistantContent += ragService.formatSourceCitations(sources);
    }

    // Save assistant message
    const assistantMessage = await this.saveMessage(
      conversationId,
      'assistant',
      assistantContent,
      {
        ragContext: sources.length > 0 ? sources : null,
        tokenCount: response.usage?.total_tokens,
        modelUsed: response.model,
        latencyMs: latency,
      }
    );

    // Update agent metrics
    await agentsService.incrementMessageCount(conversation.agent_id);

    // Log API usage
    await this.logApiUsage(conversation, response.usage);

    return {
      userMessage,
      assistantMessage,
      sources,
    };
  }

  async regenerate(conversationId, messageId, userId) {
    // Get the user message before this assistant message
    const messageResult = await query(
      `SELECT m.*, c.agent_id
       FROM messages m
       JOIN conversations c ON m.conversation_id = c.id
       WHERE m.id = $1 AND m.conversation_id = $2 AND m.role = 'assistant'`,
      [messageId, conversationId]
    );

    if (messageResult.rows.length === 0) {
      throw new NotFoundError('Message not found');
    }

    // Get the previous user message
    const userMsgResult = await query(
      `SELECT content FROM messages
       WHERE conversation_id = $1 AND role = 'user' AND created_at < $2
       ORDER BY created_at DESC LIMIT 1`,
      [conversationId, messageResult.rows[0].created_at]
    );

    if (userMsgResult.rows.length === 0) {
      throw new NotFoundError('Original user message not found');
    }

    // Delete the old assistant message
    await query('DELETE FROM messages WHERE id = $1', [messageId]);

    // Regenerate
    return this.sendMessage(conversationId, userId, userMsgResult.rows[0].content);
  }

  async saveMessage(conversationId, role, content, metadata = {}) {
    const result = await query(
      `INSERT INTO messages (conversation_id, role, content, rag_context, token_count, model_used, latency_ms)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        conversationId,
        role,
        content,
        metadata.ragContext ? JSON.stringify(metadata.ragContext) : null,
        metadata.tokenCount || null,
        metadata.modelUsed || null,
        metadata.latencyMs || null,
      ]
    );

    return result.rows[0];
  }

  async getHistory(conversationId, limit = CONTEXT_WINDOW_SIZE) {
    const result = await query(
      `SELECT role, content FROM messages
       WHERE conversation_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [conversationId, limit]
    );

    return result.rows.reverse();
  }

  async pinMessage(messageId, userId, pinned) {
    // Verify ownership through conversation
    const result = await query(
      `UPDATE messages SET is_pinned = $1
       WHERE id = $2
       AND conversation_id IN (SELECT id FROM conversations WHERE user_id = $3)
       RETURNING *`,
      [pinned, messageId, userId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Message not found');
    }

    return result.rows[0];
  }

  async editMessage(messageId, userId, newContent) {
    const result = await query(
      `UPDATE messages SET content = $1, is_edited = true, edited_at = NOW()
       WHERE id = $2
       AND conversation_id IN (SELECT id FROM conversations WHERE user_id = $3)
       AND role = 'user'
       RETURNING *`,
      [newContent, messageId, userId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Message not found or cannot be edited');
    }

    return result.rows[0];
  }

  async logApiUsage(conversation, usage) {
    if (!usage) return;

    await query(
      `INSERT INTO api_usage (tenant_id, user_id, agent_id, model, prompt_tokens, completion_tokens, total_tokens, date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_DATE)
       ON CONFLICT DO NOTHING`,
      [
        conversation.tenant_id,
        conversation.user_id,
        conversation.agent_id,
        conversation.model,
        usage.prompt_tokens,
        usage.completion_tokens,
        usage.total_tokens,
      ]
    );
  }
}

module.exports = new ChatService();
