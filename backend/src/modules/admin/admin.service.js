const { query } = require('../../config/database');
const { paginate, paginatedResponse } = require('../../utils/pagination.utils');

class AdminService {
  async getStats(tenantId) {
    // User stats
    const userStats = await query(
      `SELECT
        COUNT(*) as total_users,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days') as new_users_7d,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '30 days') as new_users_30d,
        COUNT(*) FILTER (WHERE is_active = false) as blocked_users
       FROM users WHERE tenant_id = $1 AND deleted_at IS NULL`,
      [tenantId]
    );

    // Agent stats
    const agentStats = await query(
      `SELECT
        COUNT(*) as total_agents,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days') as new_agents_7d,
        COUNT(*) FILTER (WHERE is_public = true) as public_agents
       FROM agents WHERE tenant_id = $1 AND deleted_at IS NULL`,
      [tenantId]
    );

    // Conversation stats
    const conversationStats = await query(
      `SELECT
        COUNT(*) as total_conversations,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days') as new_conversations_7d
       FROM conversations WHERE tenant_id = $1 AND deleted_at IS NULL`,
      [tenantId]
    );

    // Message stats
    const messageStats = await query(
      `SELECT COUNT(*) as total_messages
       FROM messages m
       JOIN conversations c ON m.conversation_id = c.id
       WHERE c.tenant_id = $1`,
      [tenantId]
    );

    // Token usage
    const tokenStats = await query(
      `SELECT
        SUM(total_tokens) as total_tokens,
        SUM(total_tokens) FILTER (WHERE date > NOW() - INTERVAL '7 days') as tokens_7d,
        SUM(total_tokens) FILTER (WHERE date > NOW() - INTERVAL '30 days') as tokens_30d
       FROM api_usage WHERE tenant_id = $1`,
      [tenantId]
    );

    return {
      users: userStats.rows[0],
      agents: agentStats.rows[0],
      conversations: conversationStats.rows[0],
      messages: messageStats.rows[0],
      tokens: tokenStats.rows[0],
    };
  }

  async getUsersGrowth(tenantId, days = 30) {
    const result = await query(
      `SELECT DATE(created_at) as date, COUNT(*) as count
       FROM users
       WHERE tenant_id = $1 AND created_at > NOW() - INTERVAL '${days} days'
       GROUP BY DATE(created_at)
       ORDER BY date`,
      [tenantId]
    );

    return result.rows;
  }

  async getUsageByModel(tenantId, days = 30) {
    const result = await query(
      `SELECT model, SUM(total_tokens) as tokens, COUNT(*) as requests
       FROM api_usage
       WHERE tenant_id = $1 AND date > NOW() - INTERVAL '${days} days'
       GROUP BY model
       ORDER BY tokens DESC`,
      [tenantId]
    );

    return result.rows;
  }

  async getTopAgents(tenantId, limit = 10) {
    const result = await query(
      `SELECT a.id, a.title, a.usage_count, a.message_count,
              (SELECT COUNT(*) FROM conversations WHERE agent_id = a.id) as conversation_count
       FROM agents a
       WHERE a.tenant_id = $1 AND a.deleted_at IS NULL
       ORDER BY a.usage_count DESC
       LIMIT $2`,
      [tenantId, limit]
    );

    return result.rows;
  }

  async getLogs(tenantId, queryParams) {
    const { page, limit, offset } = paginate(queryParams);
    const { action, userId, entityType, startDate, endDate } = queryParams;

    let whereConditions = ['tenant_id = $1'];
    let params = [tenantId];
    let paramIndex = 2;

    if (action) {
      whereConditions.push(`action = $${paramIndex++}`);
      params.push(action);
    }

    if (userId) {
      whereConditions.push(`user_id = $${paramIndex++}`);
      params.push(userId);
    }

    if (entityType) {
      whereConditions.push(`entity_type = $${paramIndex++}`);
      params.push(entityType);
    }

    if (startDate) {
      whereConditions.push(`created_at >= $${paramIndex++}`);
      params.push(startDate);
    }

    if (endDate) {
      whereConditions.push(`created_at <= $${paramIndex++}`);
      params.push(endDate);
    }

    const whereClause = whereConditions.join(' AND ');

    const countResult = await query(
      `SELECT COUNT(*) FROM activity_logs WHERE ${whereClause}`,
      params
    );

    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      `SELECT al.*, u.name as user_name, u.email as user_email
       FROM activity_logs al
       LEFT JOIN users u ON al.user_id = u.id
       WHERE ${whereClause}
       ORDER BY al.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      [...params, limit, offset]
    );

    return paginatedResponse(result.rows, total, { page, limit });
  }

  async logActivity(tenantId, userId, action, entityType, entityId, details = {}, req = null) {
    await query(
      `INSERT INTO activity_logs (tenant_id, user_id, action, entity_type, entity_id, details, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        tenantId,
        userId,
        action,
        entityType,
        entityId,
        JSON.stringify(details),
        req?.ip || null,
        req?.get('user-agent') || null,
      ]
    );
  }
}

module.exports = new AdminService();
