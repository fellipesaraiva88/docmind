const { v4: uuidv4 } = require('uuid');
const { query, withTransaction } = require('../../config/database');
const { NotFoundError, ValidationError, ForbiddenError } = require('../../middleware/errorHandler.middleware');
const { paginate, paginatedResponse } = require('../../utils/pagination.utils');

class WorkspacesService {
  async list(userId, tenantId, queryParams) {
    const { page, limit, offset } = paginate(queryParams);

    const countResult = await query(
      `SELECT COUNT(DISTINCT w.id) FROM workspaces w
       LEFT JOIN workspace_members wm ON w.id = wm.workspace_id
       WHERE w.tenant_id = $1 AND w.deleted_at IS NULL
       AND (w.owner_id = $2 OR wm.user_id = $2)`,
      [tenantId, userId]
    );

    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      `SELECT DISTINCT w.*,
              CASE WHEN w.owner_id = $2 THEN 'owner' ELSE wm.role END as user_role,
              (SELECT COUNT(*) FROM workspace_members WHERE workspace_id = w.id) as member_count,
              (SELECT COUNT(*) FROM agents WHERE workspace_id = w.id AND deleted_at IS NULL) as agent_count
       FROM workspaces w
       LEFT JOIN workspace_members wm ON w.id = wm.workspace_id AND wm.user_id = $2
       WHERE w.tenant_id = $1 AND w.deleted_at IS NULL
       AND (w.owner_id = $2 OR wm.user_id = $2)
       ORDER BY w.is_default DESC, w.created_at DESC
       LIMIT $3 OFFSET $4`,
      [tenantId, userId, limit, offset]
    );

    return paginatedResponse(result.rows, total, { page, limit });
  }

  async getById(workspaceId, userId) {
    const result = await query(
      `SELECT w.*,
              CASE WHEN w.owner_id = $2 THEN 'owner' ELSE wm.role END as user_role,
              (SELECT COUNT(*) FROM workspace_members WHERE workspace_id = w.id) as member_count,
              (SELECT COUNT(*) FROM agents WHERE workspace_id = w.id AND deleted_at IS NULL) as agent_count
       FROM workspaces w
       LEFT JOIN workspace_members wm ON w.id = wm.workspace_id AND wm.user_id = $2
       WHERE w.id = $1 AND w.deleted_at IS NULL
       AND (w.owner_id = $2 OR wm.user_id = $2 OR w.privacy = 'public')`,
      [workspaceId, userId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Workspace not found');
    }

    return result.rows[0];
  }

  async create(userId, tenantId, data) {
    const { name, description, icon, color, privacy = 'private' } = data;

    if (!name || name.trim().length < 2) {
      throw new ValidationError('Workspace name must be at least 2 characters');
    }

    const result = await query(
      `INSERT INTO workspaces (tenant_id, owner_id, name, description, icon, color, privacy)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [tenantId, userId, name.trim(), description, icon, color, privacy]
    );

    return result.rows[0];
  }

  async update(workspaceId, userId, data) {
    // Check ownership or admin role
    const workspace = await this.getById(workspaceId, userId);

    if (workspace.owner_id !== userId && workspace.user_role !== 'admin') {
      throw new ForbiddenError('Only owner or admin can update workspace');
    }

    const { name, description, icon, color, privacy } = data;
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(name.trim());
    }

    if (description !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      values.push(description);
    }

    if (icon !== undefined) {
      updates.push(`icon = $${paramIndex++}`);
      values.push(icon);
    }

    if (color !== undefined) {
      updates.push(`color = $${paramIndex++}`);
      values.push(color);
    }

    if (privacy !== undefined) {
      updates.push(`privacy = $${paramIndex++}`);
      values.push(privacy);
    }

    if (updates.length === 0) {
      throw new ValidationError('No fields to update');
    }

    updates.push('updated_at = NOW()');
    values.push(workspaceId);

    const result = await query(
      `UPDATE workspaces SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );

    return result.rows[0];
  }

  async delete(workspaceId, userId) {
    const workspace = await this.getById(workspaceId, userId);

    if (workspace.owner_id !== userId) {
      throw new ForbiddenError('Only owner can delete workspace');
    }

    if (workspace.is_default) {
      throw new ValidationError('Cannot delete default workspace');
    }

    await query(
      'UPDATE workspaces SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1',
      [workspaceId]
    );

    return { message: 'Workspace deleted successfully' };
  }

  async transferOwnership(workspaceId, currentOwnerId, newOwnerId) {
    const workspace = await query(
      'SELECT * FROM workspaces WHERE id = $1 AND owner_id = $2 AND deleted_at IS NULL',
      [workspaceId, currentOwnerId]
    );

    if (workspace.rows.length === 0) {
      throw new ForbiddenError('Only owner can transfer ownership');
    }

    // Verify new owner is a member
    const memberCheck = await query(
      'SELECT * FROM workspace_members WHERE workspace_id = $1 AND user_id = $2',
      [workspaceId, newOwnerId]
    );

    if (memberCheck.rows.length === 0) {
      throw new ValidationError('New owner must be a member of the workspace');
    }

    await withTransaction(async (client) => {
      // Update workspace owner
      await client.query(
        'UPDATE workspaces SET owner_id = $1, updated_at = NOW() WHERE id = $2',
        [newOwnerId, workspaceId]
      );

      // Remove new owner from members (owners are not in members table)
      await client.query(
        'DELETE FROM workspace_members WHERE workspace_id = $1 AND user_id = $2',
        [workspaceId, newOwnerId]
      );

      // Add previous owner as admin member
      await client.query(
        `INSERT INTO workspace_members (workspace_id, user_id, role)
         VALUES ($1, $2, 'admin')`,
        [workspaceId, currentOwnerId]
      );
    });

    return { message: 'Ownership transferred successfully' };
  }
}

module.exports = new WorkspacesService();
