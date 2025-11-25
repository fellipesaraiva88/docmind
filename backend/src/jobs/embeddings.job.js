const axios = require('axios');
const knowledgeService = require('../modules/knowledge/knowledge.service');
const chunker = require('../modules/knowledge/embeddings/chunker');
const embeddingsService = require('../modules/knowledge/embeddings/embeddings.service');
const pdfProcessor = require('../modules/knowledge/processors/pdf.processor');
const docxProcessor = require('../modules/knowledge/processors/docx.processor');
const urlProcessor = require('../modules/knowledge/processors/url.processor');
const youtubeProcessor = require('../modules/knowledge/processors/youtube.processor');
const logger = require('../utils/logger');

class EmbeddingsJob {
  async processSource(sourceId) {
    logger.info(`Processing knowledge source: ${sourceId}`);

    try {
      // Update status to processing
      await knowledgeService.updateSourceStatus(sourceId, 'processing');

      // Get source details
      const source = await knowledgeService.getSource(sourceId);

      // Extract text based on source type
      let extractedData;

      switch (source.source_type) {
        case 'pdf':
          const pdfBuffer = await this.downloadFile(source.source_url);
          extractedData = await pdfProcessor.extract(pdfBuffer);
          break;

        case 'docx':
          const docxBuffer = await this.downloadFile(source.source_url);
          extractedData = await docxProcessor.extract(docxBuffer);
          break;

        case 'txt':
        case 'md':
          const textBuffer = await this.downloadFile(source.source_url);
          extractedData = { text: textBuffer.toString('utf-8'), metadata: {} };
          break;

        case 'url':
          extractedData = await urlProcessor.extract(source.source_url);
          break;

        case 'youtube':
          const videoId = source.metadata?.videoId || knowledgeService.extractYoutubeId(source.source_url);
          extractedData = await youtubeProcessor.extract(videoId);
          break;

        default:
          throw new Error(`Unsupported source type: ${source.source_type}`);
      }

      if (!extractedData.text || extractedData.text.trim().length === 0) {
        throw new Error('No text content extracted');
      }

      logger.info(`Extracted ${extractedData.text.length} characters from ${source.source_name}`);

      // Chunk the text
      const chunks = chunker.chunk(extractedData.text, {
        sourceId,
        sourceName: source.source_name,
        sourceType: source.source_type,
        ...extractedData.metadata,
      });

      logger.info(`Created ${chunks.length} chunks`);

      // Generate embeddings
      const chunksWithEmbeddings = await embeddingsService.generateForChunks(chunks);

      logger.info(`Generated embeddings for ${chunksWithEmbeddings.length} chunks`);

      // Save chunks to database
      await knowledgeService.saveChunks(sourceId, source.agent_id, chunksWithEmbeddings);

      // Update status to completed
      await knowledgeService.updateSourceStatus(sourceId, 'completed');

      logger.info(`Successfully processed source: ${sourceId}`);

      return { success: true, chunks: chunks.length };
    } catch (error) {
      logger.error(`Error processing source ${sourceId}:`, error);

      // Update status to failed
      await knowledgeService.updateSourceStatus(sourceId, 'failed', error.message);

      throw error;
    }
  }

  async downloadFile(url) {
    const response = await axios.get(url, {
      responseType: 'arraybuffer',
      timeout: 60000,
    });

    return Buffer.from(response.data);
  }

  async retryFailed() {
    const { query } = require('../config/database');

    const result = await query(
      `SELECT id FROM agent_knowledge_sources
       WHERE status = 'failed'
       AND created_at > NOW() - INTERVAL '24 hours'`
    );

    logger.info(`Found ${result.rows.length} failed sources to retry`);

    for (const source of result.rows) {
      try {
        await this.processSource(source.id);
      } catch (error) {
        logger.error(`Retry failed for source ${source.id}:`, error);
      }
    }
  }
}

module.exports = new EmbeddingsJob();
