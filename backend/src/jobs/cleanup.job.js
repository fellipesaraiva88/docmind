const { query } = require('../config/database');
const storageService = require('../modules/storage/storage.service');
const { deleteFile } = require('../config/cloudflare');
const logger = require('../utils/logger');

class CleanupJob {
  async run() {
    logger.info('Starting cleanup job');

    try {
      await Promise.all([
        this.cleanupExpiredFiles(),
        this.cleanupExpiredTokens(),
        this.cleanupExpiredInvites(),
        this.cleanupOldLogs(),
      ]);

      logger.info('Cleanup job completed');
    } catch (error) {
      logger.error('Cleanup job error:', error);
    }
  }

  async cleanupExpiredFiles() {
    const result = await storageService.deleteExpired();
    logger.info(`Cleaned up ${result.deletedCount} expired files`);
  }

  async cleanupExpiredTokens() {
    // Clean up expired password reset tokens
    const result = await query(
      `DELETE FROM password_reset_tokens
       WHERE expires_at < NOW() OR used_at IS NOT NULL`
    );

    logger.info(`Cleaned up ${result.rowCount} expired password reset tokens`);
  }

  async cleanupExpiredInvites() {
    // Clean up expired and accepted workspace invites
    const result = await query(
      `DELETE FROM workspace_invites
       WHERE expires_at < NOW() OR accepted_at IS NOT NULL`
    );

    logger.info(`Cleaned up ${result.rowCount} expired workspace invites`);
  }

  async cleanupOldLogs() {
    // Delete activity logs older than 90 days
    const result = await query(
      `DELETE FROM activity_logs
       WHERE created_at < NOW() - INTERVAL '90 days'`
    );

    logger.info(`Cleaned up ${result.rowCount} old activity logs`);
  }

  async cleanupDeletedResources() {
    // Hard delete resources that have been soft deleted for more than 30 days

    // Users
    const usersResult = await query(
      `DELETE FROM users
       WHERE deleted_at IS NOT NULL AND deleted_at < NOW() - INTERVAL '30 days'`
    );
    logger.info(`Hard deleted ${usersResult.rowCount} users`);

    // Agents
    const agentsResult = await query(
      `DELETE FROM agents
       WHERE deleted_at IS NOT NULL AND deleted_at < NOW() - INTERVAL '30 days'`
    );
    logger.info(`Hard deleted ${agentsResult.rowCount} agents`);

    // Workspaces
    const workspacesResult = await query(
      `DELETE FROM workspaces
       WHERE deleted_at IS NOT NULL AND deleted_at < NOW() - INTERVAL '30 days'`
    );
    logger.info(`Hard deleted ${workspacesResult.rowCount} workspaces`);

    // Conversations
    const conversationsResult = await query(
      `DELETE FROM conversations
       WHERE deleted_at IS NOT NULL AND deleted_at < NOW() - INTERVAL '30 days'`
    );
    logger.info(`Hard deleted ${conversationsResult.rowCount} conversations`);
  }
}

module.exports = new CleanupJob();
