const { query } = require('../../config/database');

class StatisticsService {
  async getDashboardStats(tenantId) {
    const [users, agents, conversations, usage] = await Promise.all([
      this.getUserStats(tenantId),
      this.getAgentStats(tenantId),
      this.getConversationStats(tenantId),
      this.getUsageStats(tenantId),
    ]);

    return {
      users,
      agents,
      conversations,
      usage,
    };
  }

  async getUserStats(tenantId) {
    const result = await query(
      `SELECT
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours') as today,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days') as this_week,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '30 days') as this_month,
        COUNT(*) FILTER (WHERE last_login_at > NOW() - INTERVAL '24 hours') as active_today
       FROM users WHERE tenant_id = $1 AND deleted_at IS NULL`,
      [tenantId]
    );

    return result.rows[0];
  }

  async getAgentStats(tenantId) {
    const result = await query(
      `SELECT
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE is_public = true) as public,
        SUM(usage_count) as total_usage,
        SUM(message_count) as total_messages
       FROM agents WHERE tenant_id = $1 AND deleted_at IS NULL`,
      [tenantId]
    );

    return result.rows[0];
  }

  async getConversationStats(tenantId) {
    const result = await query(
      `SELECT
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours') as today,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days') as this_week
       FROM conversations WHERE tenant_id = $1 AND deleted_at IS NULL`,
      [tenantId]
    );

    return result.rows[0];
  }

  async getUsageStats(tenantId) {
    const result = await query(
      `SELECT
        SUM(total_tokens) as total_tokens,
        SUM(prompt_tokens) as prompt_tokens,
        SUM(completion_tokens) as completion_tokens,
        SUM(total_tokens) FILTER (WHERE date = CURRENT_DATE) as tokens_today,
        SUM(total_tokens) FILTER (WHERE date > NOW() - INTERVAL '7 days') as tokens_week,
        SUM(estimated_cost) as estimated_cost
       FROM api_usage WHERE tenant_id = $1`,
      [tenantId]
    );

    return result.rows[0];
  }

  async getUsageTimeline(tenantId, days = 30) {
    const result = await query(
      `SELECT date, SUM(total_tokens) as tokens, COUNT(*) as requests
       FROM api_usage
       WHERE tenant_id = $1 AND date > NOW() - INTERVAL '${days} days'
       GROUP BY date
       ORDER BY date`,
      [tenantId]
    );

    return result.rows;
  }

  async getCategoryDistribution(tenantId) {
    const result = await query(
      `SELECT category, COUNT(*) as count
       FROM agents
       WHERE tenant_id = $1 AND deleted_at IS NULL AND category IS NOT NULL
       GROUP BY category
       ORDER BY count DESC`,
      [tenantId]
    );

    return result.rows;
  }
}

module.exports = new StatisticsService();
