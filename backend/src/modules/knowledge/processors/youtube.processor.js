const { Innertube } = require('youtubei.js');
const logger = require('../../../utils/logger');

class YoutubeProcessor {
  constructor() {
    this.youtube = null;
  }

  async getClient() {
    if (!this.youtube) {
      this.youtube = await Innertube.create();
    }
    return this.youtube;
  }

  async extract(videoId) {
    try {
      const youtube = await this.getClient();
      const info = await youtube.getInfo(videoId);

      // Try to get transcript
      let text = '';
      let segments = [];

      try {
        const transcriptInfo = await info.getTranscript();
        if (transcriptInfo?.transcript?.content?.body?.initial_segments) {
          segments = transcriptInfo.transcript.content.body.initial_segments;
          text = segments
            .map(segment => segment.snippet?.text || '')
            .filter(t => t)
            .join(' ');
        }
      } catch (transcriptError) {
        logger.warn('Could not get transcript, trying captions:', transcriptError.message);

        // Try captions as fallback
        try {
          const captions = info.captions;
          if (captions?.length > 0) {
            const caption = captions[0];
            const captionTrack = await caption.getTranscript();
            text = captionTrack
              .map(c => c.text)
              .join(' ');
          }
        } catch (captionError) {
          logger.warn('Could not get captions:', captionError.message);
        }
      }

      if (!text) {
        // Use description as fallback
        text = info.basic_info?.short_description || '';
        logger.warn('Using video description as fallback');
      }

      return {
        text: text.trim(),
        metadata: {
          videoId,
          title: info.basic_info?.title,
          channel: info.basic_info?.channel?.name,
          duration: info.basic_info?.duration,
          viewCount: info.basic_info?.view_count,
          segments: segments.length,
        },
      };
    } catch (error) {
      logger.error('YouTube processing error:', error);
      throw new Error(`Failed to process YouTube video: ${error.message}`);
    }
  }
}

module.exports = new YoutubeProcessor();
