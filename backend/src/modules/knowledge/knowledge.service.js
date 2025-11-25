const { query } = require('../../config/database');
const { NotFoundError, ValidationError } = require('../../middleware/errorHandler.middleware');
const { uploadFile, deleteFile, generateStorageKey } = require('../../config/cloudflare');
const { paginate, paginatedResponse } = require('../../utils/pagination.utils');

class KnowledgeService {
  async listSources(agentId, queryParams = {}) {
    const { page, limit, offset } = paginate(queryParams);

    const countResult = await query(
      'SELECT COUNT(*) FROM agent_knowledge_sources WHERE agent_id = $1',
      [agentId]
    );

    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      `SELECT aks.*,
              (SELECT COUNT(*) FROM agent_knowledge_chunks WHERE source_id = aks.id) as chunk_count
       FROM agent_knowledge_sources aks
       WHERE aks.agent_id = $1
       ORDER BY aks.created_at DESC
       LIMIT $2 OFFSET $3`,
      [agentId, limit, offset]
    );

    return paginatedResponse(result.rows, total, { page, limit });
  }

  async getSource(sourceId) {
    const result = await query(
      `SELECT aks.*,
              (SELECT COUNT(*) FROM agent_knowledge_chunks WHERE source_id = aks.id) as chunk_count
       FROM agent_knowledge_sources aks
       WHERE aks.id = $1`,
      [sourceId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Knowledge source not found');
    }

    return result.rows[0];
  }

  async createSource(agentId, sourceType, sourceName, sourceUrl, metadata = {}) {
    const result = await query(
      `INSERT INTO agent_knowledge_sources (agent_id, source_type, source_name, source_url, metadata, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING *`,
      [agentId, sourceType, sourceName, sourceUrl, JSON.stringify(metadata)]
    );

    return result.rows[0];
  }

  async uploadDocument(agentId, file) {
    // Upload to R2
    const storageKey = generateStorageKey('knowledge', agentId, file.originalname);
    const uploadResult = await uploadFile(storageKey, file.buffer, file.mimetype);

    // Create source record
    const source = await this.createSource(
      agentId,
      this.getTypeFromMime(file.mimetype),
      file.originalname,
      uploadResult.url,
      {
        fileSize: file.size,
        mimeType: file.mimetype,
        storageKey,
      }
    );

    return source;
  }

  async addUrl(agentId, url, title = null) {
    // Validate URL
    try {
      new URL(url);
    } catch {
      throw new ValidationError('Invalid URL');
    }

    const source = await this.createSource(
      agentId,
      'url',
      title || url,
      url,
      { originalUrl: url }
    );

    return source;
  }

  async addYoutube(agentId, youtubeUrl) {
    // Extract video ID
    const videoId = this.extractYoutubeId(youtubeUrl);
    if (!videoId) {
      throw new ValidationError('Invalid YouTube URL');
    }

    const source = await this.createSource(
      agentId,
      'youtube',
      `YouTube: ${videoId}`,
      youtubeUrl,
      { videoId }
    );

    return source;
  }

  async deleteSource(sourceId) {
    const source = await this.getSource(sourceId);

    // Delete from R2 if it's a file
    if (source.metadata?.storageKey) {
      try {
        await deleteFile(source.metadata.storageKey);
      } catch (error) {
        console.error('Error deleting file from R2:', error);
      }
    }

    // Delete chunks first
    await query('DELETE FROM agent_knowledge_chunks WHERE source_id = $1', [sourceId]);

    // Delete source
    await query('DELETE FROM agent_knowledge_sources WHERE id = $1', [sourceId]);

    return { message: 'Knowledge source deleted' };
  }

  async updateSourceStatus(sourceId, status, errorMessage = null) {
    await query(
      `UPDATE agent_knowledge_sources SET
       status = $1,
       error_message = $2,
       processed_at = CASE WHEN $1 = 'completed' THEN NOW() ELSE processed_at END,
       updated_at = NOW()
       WHERE id = $3`,
      [status, errorMessage, sourceId]
    );
  }

  async saveChunks(sourceId, agentId, chunks) {
    for (const chunk of chunks) {
      await query(
        `INSERT INTO agent_knowledge_chunks (source_id, agent_id, content, chunk_index, token_count, embedding, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          sourceId,
          agentId,
          chunk.content,
          chunk.index,
          chunk.tokenCount,
          `[${chunk.embedding.join(',')}]`,
          JSON.stringify(chunk.metadata || {}),
        ]
      );
    }
  }

  getTypeFromMime(mimeType) {
    const typeMap = {
      'application/pdf': 'pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
      'text/plain': 'txt',
      'text/markdown': 'md',
    };
    return typeMap[mimeType] || 'unknown';
  }

  extractYoutubeId(url) {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /^([a-zA-Z0-9_-]{11})$/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }

    return null;
  }
}

module.exports = new KnowledgeService();
