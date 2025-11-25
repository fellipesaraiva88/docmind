const pdfParse = require('pdf-parse');
const logger = require('../../../utils/logger');

class PdfProcessor {
  async extract(buffer) {
    try {
      const data = await pdfParse(buffer);

      return {
        text: data.text,
        metadata: {
          pages: data.numpages,
          info: data.info,
        },
      };
    } catch (error) {
      logger.error('PDF processing error:', error);
      throw new Error(`Failed to process PDF: ${error.message}`);
    }
  }
}

module.exports = new PdfProcessor();
