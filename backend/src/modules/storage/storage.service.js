const { query } = require('../../config/database');
const { uploadFile, deleteFile, getSignedDownloadUrl, generateStorageKey } = require('../../config/cloudflare');
const { NotFoundError, ValidationError } = require('../../middleware/errorHandler.middleware');
const { paginate, paginatedResponse } = require('../../utils/pagination.utils');

class StorageService {
  async upload(userId, tenantId, file, options = {}) {
    const { fileType, entityType, entityId, isPublic = false, expiresIn } = options;

    const storageKey = generateStorageKey(fileType || 'general', entityId || userId, file.originalname);

    // Upload to R2
    const uploadResult = await uploadFile(storageKey, file.buffer, file.mimetype);

    // Calculate expiration
    let expiresAt = null;
    if (expiresIn) {
      expiresAt = new Date(Date.now() + expiresIn * 1000);
    }

    // Save metadata to database
    const result = await query(
      `INSERT INTO files (tenant_id, user_id, filename, original_name, mime_type, file_size,
                         storage_key, storage_url, file_type, entity_type, entity_id, is_public, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [
        tenantId,
        userId,
        storageKey.split('/').pop(),
        file.originalname,
        file.mimetype,
        file.size,
        storageKey,
        uploadResult.url,
        fileType,
        entityType,
        entityId,
        isPublic,
        expiresAt,
      ]
    );

    return result.rows[0];
  }

  async list(tenantId, queryParams) {
    const { page, limit, offset } = paginate(queryParams);
    const { fileType, entityType, entityId, userId } = queryParams;

    let whereConditions = ['tenant_id = $1', 'deleted_at IS NULL'];
    let params = [tenantId];
    let paramIndex = 2;

    if (fileType) {
      whereConditions.push(`file_type = $${paramIndex++}`);
      params.push(fileType);
    }

    if (entityType) {
      whereConditions.push(`entity_type = $${paramIndex++}`);
      params.push(entityType);
    }

    if (entityId) {
      whereConditions.push(`entity_id = $${paramIndex++}`);
      params.push(entityId);
    }

    if (userId) {
      whereConditions.push(`user_id = $${paramIndex++}`);
      params.push(userId);
    }

    const whereClause = whereConditions.join(' AND ');

    const countResult = await query(
      `SELECT COUNT(*) FROM files WHERE ${whereClause}`,
      params
    );

    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      `SELECT * FROM files WHERE ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      [...params, limit, offset]
    );

    return paginatedResponse(result.rows, total, { page, limit });
  }

  async getById(fileId, tenantId) {
    const result = await query(
      'SELECT * FROM files WHERE id = $1 AND tenant_id = $2 AND deleted_at IS NULL',
      [fileId, tenantId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('File not found');
    }

    return result.rows[0];
  }

  async getDownloadUrl(fileId, tenantId, expiresIn = 3600) {
    const file = await this.getById(fileId, tenantId);

    if (file.is_public) {
      return { url: file.storage_url };
    }

    const signedUrl = await getSignedDownloadUrl(file.storage_key, expiresIn);
    return { url: signedUrl, expiresIn };
  }

  async delete(fileId, tenantId) {
    const file = await this.getById(fileId, tenantId);

    // Delete from R2
    try {
      await deleteFile(file.storage_key);
    } catch (error) {
      console.error('Error deleting file from R2:', error);
    }

    // Soft delete in database
    await query(
      'UPDATE files SET deleted_at = NOW() WHERE id = $1',
      [fileId]
    );

    return { message: 'File deleted' };
  }

  async deleteExpired() {
    // Get expired files
    const result = await query(
      `SELECT storage_key FROM files
       WHERE expires_at IS NOT NULL AND expires_at < NOW() AND deleted_at IS NULL`
    );

    // Delete from R2
    for (const file of result.rows) {
      try {
        await deleteFile(file.storage_key);
      } catch (error) {
        console.error('Error deleting expired file:', error);
      }
    }

    // Mark as deleted in database
    await query(
      `UPDATE files SET deleted_at = NOW()
       WHERE expires_at IS NOT NULL AND expires_at < NOW() AND deleted_at IS NULL`
    );

    return { deletedCount: result.rows.length };
  }
}

module.exports = new StorageService();
