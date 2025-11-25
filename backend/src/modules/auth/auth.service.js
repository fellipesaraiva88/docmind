const { v4: uuidv4 } = require('uuid');
const { query, withTransaction } = require('../../config/database');
const { hashPassword, comparePassword } = require('../../utils/hash.utils');
const { signToken, signRefreshToken, verifyToken } = require('../../utils/jwt.utils');
const { ValidationError, UnauthorizedError, ConflictError } = require('../../middleware/errorHandler.middleware');

class AuthService {
  async register({ email, password, name, tenantId }) {
    // Check if user exists
    const existing = await query(
      'SELECT id FROM users WHERE email = $1 AND tenant_id = $2',
      [email, tenantId]
    );

    if (existing.rows.length > 0) {
      throw new ConflictError('User with this email already exists');
    }

    // Validate password strength
    if (password.length < 8) {
      throw new ValidationError('Password must be at least 8 characters');
    }

    return withTransaction(async (client) => {
      // Hash password
      const passwordHash = await hashPassword(password);

      // Create user
      const userResult = await client.query(
        `INSERT INTO users (tenant_id, email, password_hash, name)
         VALUES ($1, $2, $3, $4)
         RETURNING id, tenant_id, email, name, created_at`,
        [tenantId, email, passwordHash, name]
      );

      const user = userResult.rows[0];

      // Assign default role (member)
      await client.query(
        `INSERT INTO user_roles (user_id, role_id, tenant_id)
         SELECT $1, id, $2 FROM roles WHERE name = 'member'`,
        [user.id, tenantId]
      );

      // Create default workspace
      await client.query(
        `INSERT INTO workspaces (tenant_id, owner_id, name, is_default)
         VALUES ($1, $2, 'Meu Workspace', true)`,
        [tenantId, user.id]
      );

      // Generate tokens
      const token = signToken({ userId: user.id, tenantId });
      const refreshToken = signRefreshToken({ userId: user.id, tenantId });

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          roles: ['member'],
        },
        token,
        refreshToken,
      };
    });
  }

  async login({ email, password, tenantId }) {
    // Find user
    const result = await query(
      `SELECT u.id, u.tenant_id, u.email, u.name, u.password_hash, u.is_active, u.avatar_url,
              array_agg(r.name) FILTER (WHERE r.name IS NOT NULL) as roles
       FROM users u
       LEFT JOIN user_roles ur ON u.id = ur.user_id
       LEFT JOIN roles r ON ur.role_id = r.id
       WHERE u.email = $1 AND u.tenant_id = $2 AND u.deleted_at IS NULL
       GROUP BY u.id`,
      [email, tenantId]
    );

    if (result.rows.length === 0) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const user = result.rows[0];

    if (!user.is_active) {
      throw new UnauthorizedError('Account is disabled');
    }

    if (!user.password_hash) {
      throw new UnauthorizedError('Please login with Google');
    }

    // Verify password
    const validPassword = await comparePassword(password, user.password_hash);
    if (!validPassword) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Update last login
    await query(
      'UPDATE users SET last_login_at = NOW() WHERE id = $1',
      [user.id]
    );

    // Generate tokens
    const token = signToken({ userId: user.id, tenantId: user.tenant_id });
    const refreshToken = signRefreshToken({ userId: user.id, tenantId: user.tenant_id });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatar_url,
        roles: user.roles || [],
      },
      token,
      refreshToken,
    };
  }

  async refreshToken(token) {
    const payload = verifyToken(token);
    if (!payload) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    // Check if user still exists and is active
    const result = await query(
      'SELECT id, tenant_id, is_active FROM users WHERE id = $1 AND deleted_at IS NULL',
      [payload.userId]
    );

    if (result.rows.length === 0 || !result.rows[0].is_active) {
      throw new UnauthorizedError('User not found or disabled');
    }

    const user = result.rows[0];

    // Generate new tokens
    const newToken = signToken({ userId: user.id, tenantId: user.tenant_id });
    const newRefreshToken = signRefreshToken({ userId: user.id, tenantId: user.tenant_id });

    return {
      token: newToken,
      refreshToken: newRefreshToken,
    };
  }

  async forgotPassword(email, tenantId) {
    const result = await query(
      'SELECT id FROM users WHERE email = $1 AND tenant_id = $2 AND deleted_at IS NULL',
      [email, tenantId]
    );

    // Don't reveal if user exists
    if (result.rows.length === 0) {
      return { message: 'If an account exists, a reset email will be sent' };
    }

    const userId = result.rows[0].id;
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await query(
      `INSERT INTO password_reset_tokens (user_id, token, expires_at)
       VALUES ($1, $2, $3)`,
      [userId, token, expiresAt]
    );

    // TODO: Send email with reset link
    // For now, return token (in production, only send via email)
    return {
      message: 'If an account exists, a reset email will be sent',
      // Remove in production:
      resetToken: token,
    };
  }

  async resetPassword(token, newPassword) {
    if (newPassword.length < 8) {
      throw new ValidationError('Password must be at least 8 characters');
    }

    const result = await query(
      `SELECT user_id FROM password_reset_tokens
       WHERE token = $1 AND expires_at > NOW() AND used_at IS NULL`,
      [token]
    );

    if (result.rows.length === 0) {
      throw new ValidationError('Invalid or expired reset token');
    }

    const userId = result.rows[0].user_id;
    const passwordHash = await hashPassword(newPassword);

    // Update password
    await query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [passwordHash, userId]
    );

    // Mark token as used
    await query(
      'UPDATE password_reset_tokens SET used_at = NOW() WHERE token = $1',
      [token]
    );

    return { message: 'Password reset successfully' };
  }

  async getProfile(userId) {
    const result = await query(
      `SELECT u.id, u.email, u.name, u.avatar_url, u.email_verified, u.created_at,
              array_agg(r.name) FILTER (WHERE r.name IS NOT NULL) as roles
       FROM users u
       LEFT JOIN user_roles ur ON u.id = ur.user_id
       LEFT JOIN roles r ON ur.role_id = r.id
       WHERE u.id = $1 AND u.deleted_at IS NULL
       GROUP BY u.id`,
      [userId]
    );

    if (result.rows.length === 0) {
      throw new UnauthorizedError('User not found');
    }

    const user = result.rows[0];
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatar_url,
      emailVerified: user.email_verified,
      roles: user.roles || [],
      createdAt: user.created_at,
    };
  }

  async updateProfile(userId, data) {
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (data.name) {
      updates.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }

    if (data.avatarUrl !== undefined) {
      updates.push(`avatar_url = $${paramIndex++}`);
      values.push(data.avatarUrl);
    }

    if (updates.length === 0) {
      throw new ValidationError('No fields to update');
    }

    updates.push('updated_at = NOW()');
    values.push(userId);

    const result = await query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING id, email, name, avatar_url`,
      values
    );

    return result.rows[0];
  }

  async changePassword(userId, currentPassword, newPassword) {
    if (newPassword.length < 8) {
      throw new ValidationError('Password must be at least 8 characters');
    }

    const result = await query(
      'SELECT password_hash FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      throw new UnauthorizedError('User not found');
    }

    const user = result.rows[0];

    if (!user.password_hash) {
      throw new ValidationError('Cannot change password for OAuth accounts');
    }

    const validPassword = await comparePassword(currentPassword, user.password_hash);
    if (!validPassword) {
      throw new UnauthorizedError('Current password is incorrect');
    }

    const passwordHash = await hashPassword(newPassword);

    await query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [passwordHash, userId]
    );

    return { message: 'Password changed successfully' };
  }
}

module.exports = new AuthService();
