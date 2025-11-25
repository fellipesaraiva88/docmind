const { query } = require('../../config/database');
const { NotFoundError, ValidationError, ForbiddenError, ConflictError } = require('../../middleware/errorHandler.middleware');

class MembersService {
  async list(workspaceId) {
    const result = await query(
      `SELECT u.id, u.email, u.name, u.avatar_url, wm.role, wm.joined_at
       FROM workspace_members wm
       JOIN users u ON wm.user_id = u.id
       WHERE wm.workspace_id = $1 AND u.deleted_at IS NULL
       ORDER BY wm.joined_at ASC`,
      [workspaceId]
    );

    // Also get owner
    const ownerResult = await query(
      `SELECT u.id, u.email, u.name, u.avatar_url, 'owner' as role, w.created_at as joined_at
       FROM workspaces w
       JOIN users u ON w.owner_id = u.id
       WHERE w.id = $1`,
      [workspaceId]
    );

    return [...ownerResult.rows, ...result.rows];
  }

  async add(workspaceId, userId, role = 'member', addedBy) {
    // Check if already a member
    const existing = await query(
      'SELECT * FROM workspace_members WHERE workspace_id = $1 AND user_id = $2',
      [workspaceId, userId]
    );

    if (existing.rows.length > 0) {
      throw new ConflictError('User is already a member');
    }

    // Check if user is owner
    const workspace = await query(
      'SELECT owner_id FROM workspaces WHERE id = $1',
      [workspaceId]
    );

    if (workspace.rows[0]?.owner_id === userId) {
      throw new ConflictError('User is the owner of this workspace');
    }

    // Add member
    await query(
      `INSERT INTO workspace_members (workspace_id, user_id, role)
       VALUES ($1, $2, $3)`,
      [workspaceId, userId, role]
    );

    return { message: 'Member added successfully' };
  }

  async updateRole(workspaceId, userId, newRole, updatedBy) {
    // Validate role
    if (!['admin', 'member'].includes(newRole)) {
      throw new ValidationError('Invalid role. Must be admin or member');
    }

    const result = await query(
      `UPDATE workspace_members SET role = $1
       WHERE workspace_id = $2 AND user_id = $3
       RETURNING *`,
      [newRole, workspaceId, userId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Member not found');
    }

    return result.rows[0];
  }

  async remove(workspaceId, userId, removedBy) {
    // Can't remove owner
    const workspace = await query(
      'SELECT owner_id FROM workspaces WHERE id = $1',
      [workspaceId]
    );

    if (workspace.rows[0]?.owner_id === userId) {
      throw new ForbiddenError('Cannot remove workspace owner');
    }

    const result = await query(
      'DELETE FROM workspace_members WHERE workspace_id = $1 AND user_id = $2 RETURNING *',
      [workspaceId, userId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Member not found');
    }

    return { message: 'Member removed successfully' };
  }

  async leave(workspaceId, userId) {
    // Can't leave if owner
    const workspace = await query(
      'SELECT owner_id FROM workspaces WHERE id = $1',
      [workspaceId]
    );

    if (workspace.rows[0]?.owner_id === userId) {
      throw new ForbiddenError('Owner cannot leave workspace. Transfer ownership first.');
    }

    const result = await query(
      'DELETE FROM workspace_members WHERE workspace_id = $1 AND user_id = $2 RETURNING *',
      [workspaceId, userId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('You are not a member of this workspace');
    }

    return { message: 'Left workspace successfully' };
  }
}

module.exports = new MembersService();
