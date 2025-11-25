const mammoth = require('mammoth');
const logger = require('../../../utils/logger');

class DocxProcessor {
  async extract(buffer) {
    try {
      const result = await mammoth.extractRawText({ buffer });

      return {
        text: result.value,
        metadata: {
          messages: result.messages,
        },
      };
    } catch (error) {
      logger.error('DOCX processing error:', error);
      throw new Error(`Failed to process DOCX: ${error.message}`);
    }
  }
}

module.exports = new DocxProcessor();
