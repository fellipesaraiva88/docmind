const { query } = require('../../config/database');
const { NotFoundError, ValidationError } = require('../../middleware/errorHandler.middleware');
const { paginate, paginatedResponse } = require('../../utils/pagination.utils');

class UsersService {
  async list(tenantId, queryParams) {
    const { page, limit, offset } = paginate(queryParams);
    const { search, role, status } = queryParams;

    let whereConditions = ['u.tenant_id = $1', 'u.deleted_at IS NULL'];
    let params = [tenantId];
    let paramIndex = 2;

    if (search) {
      whereConditions.push(`(u.name ILIKE $${paramIndex} OR u.email ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (status === 'active') {
      whereConditions.push('u.is_active = true');
    } else if (status === 'blocked') {
      whereConditions.push('u.is_active = false');
    }

    const whereClause = whereConditions.join(' AND ');

    // Get total count
    const countResult = await query(
      `SELECT COUNT(DISTINCT u.id) FROM users u
       LEFT JOIN user_roles ur ON u.id = ur.user_id
       LEFT JOIN roles r ON ur.role_id = r.id
       WHERE ${whereClause}${role ? ` AND r.name = $${paramIndex}` : ''}`,
      role ? [...params, role] : params
    );

    const total = parseInt(countResult.rows[0].count, 10);

    // Get users
    const result = await query(
      `SELECT u.id, u.email, u.name, u.avatar_url, u.is_active, u.email_verified,
              u.last_login_at, u.created_at,
              array_agg(r.name) FILTER (WHERE r.name IS NOT NULL) as roles
       FROM users u
       LEFT JOIN user_roles ur ON u.id = ur.user_id
       LEFT JOIN roles r ON ur.role_id = r.id
       WHERE ${whereClause}${role ? ` AND r.name = $${paramIndex}` : ''}
       GROUP BY u.id
       ORDER BY u.created_at DESC
       LIMIT $${role ? paramIndex + 1 : paramIndex} OFFSET $${role ? paramIndex + 2 : paramIndex + 1}`,
      role ? [...params, role, limit, offset] : [...params, limit, offset]
    );

    return paginatedResponse(result.rows, total, { page, limit });
  }

  async getById(userId, tenantId) {
    const result = await query(
      `SELECT u.id, u.email, u.name, u.avatar_url, u.is_active, u.email_verified,
              u.last_login_at, u.created_at,
              array_agg(r.name) FILTER (WHERE r.name IS NOT NULL) as roles
       FROM users u
       LEFT JOIN user_roles ur ON u.id = ur.user_id
       LEFT JOIN roles r ON ur.role_id = r.id
       WHERE u.id = $1 AND u.tenant_id = $2 AND u.deleted_at IS NULL
       GROUP BY u.id`,
      [userId, tenantId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('User not found');
    }

    return result.rows[0];
  }

  async update(userId, tenantId, data) {
    const { name, avatarUrl, isActive } = data;

    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(name);
    }

    if (avatarUrl !== undefined) {
      updates.push(`avatar_url = $${paramIndex++}`);
      values.push(avatarUrl);
    }

    if (isActive !== undefined) {
      updates.push(`is_active = $${paramIndex++}`);
      values.push(isActive);
    }

    if (updates.length === 0) {
      throw new ValidationError('No fields to update');
    }

    updates.push('updated_at = NOW()');
    values.push(userId, tenantId);

    const result = await query(
      `UPDATE users SET ${updates.join(', ')}
       WHERE id = $${paramIndex++} AND tenant_id = $${paramIndex}
       RETURNING id, email, name, avatar_url, is_active`,
      values
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('User not found');
    }

    return result.rows[0];
  }

  async updateRoles(userId, tenantId, roleNames) {
    // Validate roles exist
    const rolesResult = await query(
      'SELECT id, name FROM roles WHERE name = ANY($1)',
      [roleNames]
    );

    if (rolesResult.rows.length !== roleNames.length) {
      throw new ValidationError('Invalid role names');
    }

    // Remove existing roles
    await query(
      'DELETE FROM user_roles WHERE user_id = $1 AND tenant_id = $2',
      [userId, tenantId]
    );

    // Add new roles
    for (const role of rolesResult.rows) {
      await query(
        'INSERT INTO user_roles (user_id, role_id, tenant_id) VALUES ($1, $2, $3)',
        [userId, role.id, tenantId]
      );
    }

    return { roles: roleNames };
  }

  async delete(userId, tenantId) {
    const result = await query(
      `UPDATE users SET deleted_at = NOW(), updated_at = NOW()
       WHERE id = $1 AND tenant_id = $2 AND deleted_at IS NULL
       RETURNING id`,
      [userId, tenantId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('User not found');
    }

    return { message: 'User deleted successfully' };
  }

  async getActivity(userId, tenantId, queryParams) {
    const { page, limit, offset } = paginate(queryParams);

    const countResult = await query(
      `SELECT COUNT(*) FROM activity_logs
       WHERE user_id = $1 AND tenant_id = $2`,
      [userId, tenantId]
    );

    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      `SELECT * FROM activity_logs
       WHERE user_id = $1 AND tenant_id = $2
       ORDER BY created_at DESC
       LIMIT $3 OFFSET $4`,
      [userId, tenantId, limit, offset]
    );

    return paginatedResponse(result.rows, total, { page, limit });
  }
}

module.exports = new UsersService();
