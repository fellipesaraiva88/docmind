const { generateEmbedding, generateEmbeddings } = require('../../../config/openai');
const { cache } = require('../../../config/redis');
const logger = require('../../../utils/logger');

const BATCH_SIZE = 20; // OpenAI allows up to 2048 inputs, but we batch for safety
const CACHE_TTL = 86400 * 7; // 7 days

class EmbeddingsService {
  async generateForText(text) {
    // Check cache first
    const cacheKey = `embedding:${this.hashText(text)}`;
    const cached = await cache.get(cacheKey);

    if (cached) {
      logger.debug('Using cached embedding');
      return cached;
    }

    const result = await generateEmbedding(text);

    // Cache the result
    await cache.set(cacheKey, result.embedding, CACHE_TTL);

    return result.embedding;
  }

  async generateForTexts(texts) {
    if (texts.length === 0) return [];

    // Check cache for each text
    const results = new Array(texts.length);
    const uncachedIndices = [];
    const uncachedTexts = [];

    for (let i = 0; i < texts.length; i++) {
      const cacheKey = `embedding:${this.hashText(texts[i])}`;
      const cached = await cache.get(cacheKey);

      if (cached) {
        results[i] = cached;
      } else {
        uncachedIndices.push(i);
        uncachedTexts.push(texts[i]);
      }
    }

    // Generate embeddings for uncached texts in batches
    if (uncachedTexts.length > 0) {
      for (let i = 0; i < uncachedTexts.length; i += BATCH_SIZE) {
        const batch = uncachedTexts.slice(i, i + BATCH_SIZE);
        const batchIndices = uncachedIndices.slice(i, i + BATCH_SIZE);

        const { embeddings } = await generateEmbeddings(batch);

        // Store results and cache
        for (let j = 0; j < embeddings.length; j++) {
          const originalIndex = batchIndices[j];
          results[originalIndex] = embeddings[j];

          const cacheKey = `embedding:${this.hashText(batch[j])}`;
          await cache.set(cacheKey, embeddings[j], CACHE_TTL);
        }
      }
    }

    return results;
  }

  async generateForChunks(chunks) {
    const texts = chunks.map(c => c.content);
    const embeddings = await this.generateForTexts(texts);

    return chunks.map((chunk, index) => ({
      ...chunk,
      embedding: embeddings[index],
    }));
  }

  hashText(text) {
    // Simple hash for cache key
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(16);
  }
}

module.exports = new EmbeddingsService();
