const axios = require('axios');
const cheerio = require('cheerio');
const logger = require('../../../utils/logger');

class UrlProcessor {
  async extract(url) {
    try {
      const response = await axios.get(url, {
        timeout: 30000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; DocMindBot/1.0)',
        },
      });

      const html = response.data;
      const $ = cheerio.load(html);

      // Remove unwanted elements
      $('script, style, nav, header, footer, aside, iframe, noscript').remove();

      // Extract text from main content areas
      const mainContent = $('main, article, .content, .post, #content').text()
        || $('body').text();

      // Clean up text
      const text = mainContent
        .replace(/\s+/g, ' ')
        .replace(/\n\s*\n/g, '\n\n')
        .trim();

      // Extract metadata
      const title = $('title').text() || $('h1').first().text();
      const description = $('meta[name="description"]').attr('content');

      return {
        text,
        metadata: {
          title,
          description,
          url,
        },
      };
    } catch (error) {
      logger.error('URL processing error:', error);
      throw new Error(`Failed to process URL: ${error.message}`);
    }
  }
}

module.exports = new UrlProcessor();
