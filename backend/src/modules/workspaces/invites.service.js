const { v4: uuidv4 } = require('uuid');
const { query } = require('../../config/database');
const { NotFoundError, ValidationError, ConflictError } = require('../../middleware/errorHandler.middleware');

class InvitesService {
  async create(workspaceId, email, role = 'member', invitedBy) {
    // Check if user already exists and is member
    const existingUser = await query(
      `SELECT u.id FROM users u
       LEFT JOIN workspace_members wm ON u.id = wm.user_id AND wm.workspace_id = $1
       LEFT JOIN workspaces w ON w.id = $1 AND w.owner_id = u.id
       WHERE u.email = $2 AND (wm.id IS NOT NULL OR w.id IS NOT NULL)`,
      [workspaceId, email]
    );

    if (existingUser.rows.length > 0) {
      throw new ConflictError('User is already a member of this workspace');
    }

    // Check if invite already exists
    const existingInvite = await query(
      `SELECT * FROM workspace_invites
       WHERE workspace_id = $1 AND email = $2 AND accepted_at IS NULL AND expires_at > NOW()`,
      [workspaceId, email]
    );

    if (existingInvite.rows.length > 0) {
      throw new ConflictError('An invite has already been sent to this email');
    }

    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const result = await query(
      `INSERT INTO workspace_invites (workspace_id, email, role, token, invited_by, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [workspaceId, email, role, token, invitedBy, expiresAt]
    );

    // TODO: Send invite email

    return {
      invite: result.rows[0],
      inviteUrl: `${process.env.FRONTEND_URL}/invite/${token}`,
    };
  }

  async list(workspaceId) {
    const result = await query(
      `SELECT wi.*, u.name as invited_by_name
       FROM workspace_invites wi
       LEFT JOIN users u ON wi.invited_by = u.id
       WHERE wi.workspace_id = $1 AND wi.accepted_at IS NULL
       ORDER BY wi.created_at DESC`,
      [workspaceId]
    );

    return result.rows;
  }

  async cancel(inviteId, workspaceId) {
    const result = await query(
      `DELETE FROM workspace_invites
       WHERE id = $1 AND workspace_id = $2 AND accepted_at IS NULL
       RETURNING *`,
      [inviteId, workspaceId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Invite not found');
    }

    return { message: 'Invite cancelled' };
  }

  async getByToken(token) {
    const result = await query(
      `SELECT wi.*, w.name as workspace_name, u.name as invited_by_name
       FROM workspace_invites wi
       JOIN workspaces w ON wi.workspace_id = w.id
       LEFT JOIN users u ON wi.invited_by = u.id
       WHERE wi.token = $1`,
      [token]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Invite not found');
    }

    const invite = result.rows[0];

    if (invite.accepted_at) {
      throw new ValidationError('Invite has already been accepted');
    }

    if (new Date(invite.expires_at) < new Date()) {
      throw new ValidationError('Invite has expired');
    }

    return invite;
  }

  async accept(token, userId) {
    const invite = await this.getByToken(token);

    // Check if user is already a member
    const existingMember = await query(
      `SELECT * FROM workspace_members WHERE workspace_id = $1 AND user_id = $2`,
      [invite.workspace_id, userId]
    );

    if (existingMember.rows.length > 0) {
      throw new ConflictError('You are already a member of this workspace');
    }

    // Add user as member
    await query(
      `INSERT INTO workspace_members (workspace_id, user_id, role)
       VALUES ($1, $2, $3)`,
      [invite.workspace_id, userId, invite.role]
    );

    // Mark invite as accepted
    await query(
      'UPDATE workspace_invites SET accepted_at = NOW() WHERE token = $1',
      [token]
    );

    return {
      message: 'Invite accepted',
      workspaceId: invite.workspace_id,
    };
  }
}

module.exports = new InvitesService();
