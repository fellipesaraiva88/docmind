const { query } = require('../../config/database');
const { NotFoundError, ValidationError, ForbiddenError } = require('../../middleware/errorHandler.middleware');
const { paginate, paginatedResponse } = require('../../utils/pagination.utils');

class AgentsService {
  async list(userId, tenantId, queryParams) {
    const { page, limit, offset } = paginate(queryParams);
    const { workspaceId, category, search, isPublic } = queryParams;

    let whereConditions = ['a.tenant_id = $1', 'a.deleted_at IS NULL'];
    let params = [tenantId];
    let paramIndex = 2;

    // Filter by workspace or show user's agents
    if (workspaceId) {
      whereConditions.push(`a.workspace_id = $${paramIndex++}`);
      params.push(workspaceId);
    } else {
      // Show agents from user's workspaces or public agents
      whereConditions.push(`(a.owner_id = $${paramIndex++} OR a.is_public = true)`);
      params.push(userId);
    }

    if (category) {
      whereConditions.push(`a.category = $${paramIndex++}`);
      params.push(category);
    }

    if (search) {
      whereConditions.push(`(a.title ILIKE $${paramIndex} OR a.description ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (isPublic !== undefined) {
      whereConditions.push(`a.is_public = $${paramIndex++}`);
      params.push(isPublic === 'true');
    }

    const whereClause = whereConditions.join(' AND ');

    const countResult = await query(
      `SELECT COUNT(*) FROM agents a WHERE ${whereClause}`,
      params
    );

    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      `SELECT a.*,
              u.name as owner_name,
              w.name as workspace_name,
              (SELECT COUNT(*) FROM agent_knowledge_sources WHERE agent_id = a.id) as knowledge_count
       FROM agents a
       LEFT JOIN users u ON a.owner_id = u.id
       LEFT JOIN workspaces w ON a.workspace_id = w.id
       WHERE ${whereClause}
       ORDER BY a.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      [...params, limit, offset]
    );

    return paginatedResponse(result.rows, total, { page, limit });
  }

  async getById(agentId, userId) {
    const result = await query(
      `SELECT a.*,
              u.name as owner_name,
              w.name as workspace_name,
              (SELECT COUNT(*) FROM agent_knowledge_sources WHERE agent_id = a.id) as knowledge_count,
              (SELECT COUNT(*) FROM conversations WHERE agent_id = a.id AND deleted_at IS NULL) as conversation_count
       FROM agents a
       LEFT JOIN users u ON a.owner_id = u.id
       LEFT JOIN workspaces w ON a.workspace_id = w.id
       WHERE a.id = $1 AND a.deleted_at IS NULL`,
      [agentId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Agent not found');
    }

    const agent = result.rows[0];

    // Check access
    if (!agent.is_public && agent.owner_id !== userId) {
      // Check if user is member of workspace
      const memberCheck = await query(
        `SELECT * FROM workspace_members WHERE workspace_id = $1 AND user_id = $2
         UNION
         SELECT * FROM workspaces WHERE id = $1 AND owner_id = $2`,
        [agent.workspace_id, userId]
      );

      if (memberCheck.rows.length === 0) {
        throw new ForbiddenError('Access denied');
      }
    }

    return agent;
  }

  async create(userId, tenantId, data) {
    const {
      workspaceId,
      title,
      description,
      icon,
      category,
      tags = [],
      systemPrompt,
      model = 'gpt-4',
      temperature = 0.7,
      maxTokens = 2048,
      behaviorGuidelines = [],
      isPublic = false,
    } = data;

    if (!title || title.trim().length < 2) {
      throw new ValidationError('Agent title must be at least 2 characters');
    }

    if (!workspaceId) {
      throw new ValidationError('Workspace ID is required');
    }

    // Verify workspace access
    const workspaceCheck = await query(
      `SELECT * FROM workspaces w
       LEFT JOIN workspace_members wm ON w.id = wm.workspace_id AND wm.user_id = $2
       WHERE w.id = $1 AND w.deleted_at IS NULL
       AND (w.owner_id = $2 OR wm.user_id IS NOT NULL)`,
      [workspaceId, userId]
    );

    if (workspaceCheck.rows.length === 0) {
      throw new ForbiddenError('No access to this workspace');
    }

    const result = await query(
      `INSERT INTO agents (
        tenant_id, workspace_id, owner_id, title, description, icon, category, tags,
        system_prompt, model, temperature, max_tokens, behavior_guidelines, is_public
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *`,
      [
        tenantId, workspaceId, userId, title.trim(), description, icon, category,
        JSON.stringify(tags), systemPrompt, model, temperature, maxTokens,
        JSON.stringify(behaviorGuidelines), isPublic
      ]
    );

    return result.rows[0];
  }

  async update(agentId, userId, data) {
    // Check ownership
    const agent = await query(
      'SELECT * FROM agents WHERE id = $1 AND deleted_at IS NULL',
      [agentId]
    );

    if (agent.rows.length === 0) {
      throw new NotFoundError('Agent not found');
    }

    if (agent.rows[0].owner_id !== userId) {
      throw new ForbiddenError('Only owner can update agent');
    }

    const {
      title, description, icon, category, tags, systemPrompt,
      model, temperature, maxTokens, behaviorGuidelines, isPublic,
      tutorialVideoUrl, tutorialContent,
    } = data;

    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (title !== undefined) {
      updates.push(`title = $${paramIndex++}`);
      values.push(title.trim());
    }

    if (description !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      values.push(description);
    }

    if (icon !== undefined) {
      updates.push(`icon = $${paramIndex++}`);
      values.push(icon);
    }

    if (category !== undefined) {
      updates.push(`category = $${paramIndex++}`);
      values.push(category);
    }

    if (tags !== undefined) {
      updates.push(`tags = $${paramIndex++}`);
      values.push(JSON.stringify(tags));
    }

    if (systemPrompt !== undefined) {
      updates.push(`system_prompt = $${paramIndex++}`);
      values.push(systemPrompt);
    }

    if (model !== undefined) {
      updates.push(`model = $${paramIndex++}`);
      values.push(model);
    }

    if (temperature !== undefined) {
      updates.push(`temperature = $${paramIndex++}`);
      values.push(temperature);
    }

    if (maxTokens !== undefined) {
      updates.push(`max_tokens = $${paramIndex++}`);
      values.push(maxTokens);
    }

    if (behaviorGuidelines !== undefined) {
      updates.push(`behavior_guidelines = $${paramIndex++}`);
      values.push(JSON.stringify(behaviorGuidelines));
    }

    if (isPublic !== undefined) {
      updates.push(`is_public = $${paramIndex++}`);
      values.push(isPublic);
    }

    if (tutorialVideoUrl !== undefined) {
      updates.push(`tutorial_video_url = $${paramIndex++}`);
      values.push(tutorialVideoUrl);
      updates.push(`has_tutorial = $${paramIndex++}`);
      values.push(!!tutorialVideoUrl || !!tutorialContent);
    }

    if (tutorialContent !== undefined) {
      updates.push(`tutorial_content = $${paramIndex++}`);
      values.push(tutorialContent);
      if (tutorialVideoUrl === undefined) {
        updates.push(`has_tutorial = $${paramIndex++}`);
        values.push(!!tutorialContent || !!agent.rows[0].tutorial_video_url);
      }
    }

    if (updates.length === 0) {
      throw new ValidationError('No fields to update');
    }

    updates.push('updated_at = NOW()');
    values.push(agentId);

    const result = await query(
      `UPDATE agents SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );

    return result.rows[0];
  }

  async delete(agentId, userId) {
    const agent = await query(
      'SELECT owner_id FROM agents WHERE id = $1 AND deleted_at IS NULL',
      [agentId]
    );

    if (agent.rows.length === 0) {
      throw new NotFoundError('Agent not found');
    }

    if (agent.rows[0].owner_id !== userId) {
      throw new ForbiddenError('Only owner can delete agent');
    }

    await query(
      'UPDATE agents SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1',
      [agentId]
    );

    return { message: 'Agent deleted successfully' };
  }

  async incrementUsage(agentId) {
    await query(
      'UPDATE agents SET usage_count = usage_count + 1 WHERE id = $1',
      [agentId]
    );
  }

  async incrementMessageCount(agentId) {
    await query(
      'UPDATE agents SET message_count = message_count + 1 WHERE id = $1',
      [agentId]
    );
  }

  async getMetrics(agentId, userId) {
    const agent = await this.getById(agentId, userId);

    const messagesResult = await query(
      `SELECT COUNT(*) as total_messages,
              COUNT(DISTINCT conversation_id) as total_conversations
       FROM messages m
       JOIN conversations c ON m.conversation_id = c.id
       WHERE c.agent_id = $1`,
      [agentId]
    );

    const knowledgeResult = await query(
      `SELECT COUNT(*) as source_count,
              SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_count
       FROM agent_knowledge_sources
       WHERE agent_id = $1`,
      [agentId]
    );

    return {
      usageCount: agent.usage_count,
      messageCount: agent.message_count,
      averageRating: agent.average_rating,
      totalConversations: parseInt(messagesResult.rows[0].total_conversations, 10),
      totalMessages: parseInt(messagesResult.rows[0].total_messages, 10),
      knowledgeSources: parseInt(knowledgeResult.rows[0].source_count, 10),
      processedSources: parseInt(knowledgeResult.rows[0].completed_count, 10),
    };
  }
}

module.exports = new AgentsService();
