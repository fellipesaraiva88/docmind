const { encoding_for_model } = require('tiktoken');

const CHUNK_SIZE = 1000; // tokens
const CHUNK_OVERLAP = 200; // tokens

class Chunker {
  constructor(chunkSize = CHUNK_SIZE, chunkOverlap = CHUNK_OVERLAP) {
    this.chunkSize = chunkSize;
    this.chunkOverlap = chunkOverlap;
    this.encoding = null;
  }

  getEncoding() {
    if (!this.encoding) {
      try {
        this.encoding = encoding_for_model('gpt-4');
      } catch {
        // Fallback
        this.encoding = encoding_for_model('gpt-3.5-turbo');
      }
    }
    return this.encoding;
  }

  countTokens(text) {
    const encoding = this.getEncoding();
    return encoding.encode(text).length;
  }

  chunk(text, metadata = {}) {
    const chunks = [];
    const sentences = this.splitIntoSentences(text);
    const encoding = this.getEncoding();

    let currentChunk = [];
    let currentTokens = 0;
    let chunkIndex = 0;

    for (const sentence of sentences) {
      const sentenceTokens = encoding.encode(sentence).length;

      if (currentTokens + sentenceTokens > this.chunkSize && currentChunk.length > 0) {
        // Save current chunk
        const chunkText = currentChunk.join(' ');
        chunks.push({
          content: chunkText,
          index: chunkIndex++,
          tokenCount: currentTokens,
          metadata: { ...metadata, chunkIndex: chunkIndex - 1 },
        });

        // Start new chunk with overlap
        const overlapSentences = this.getOverlapSentences(currentChunk, encoding);
        currentChunk = overlapSentences;
        currentTokens = this.countTokens(overlapSentences.join(' '));
      }

      currentChunk.push(sentence);
      currentTokens += sentenceTokens;
    }

    // Don't forget the last chunk
    if (currentChunk.length > 0) {
      const chunkText = currentChunk.join(' ');
      chunks.push({
        content: chunkText,
        index: chunkIndex,
        tokenCount: currentTokens,
        metadata: { ...metadata, chunkIndex },
      });
    }

    return chunks;
  }

  splitIntoSentences(text) {
    // Split by sentence-ending punctuation, keeping the punctuation
    const sentences = text
      .replace(/\n\n+/g, '\n\n')
      .split(/(?<=[.!?])\s+|\n\n/)
      .filter(s => s.trim().length > 0)
      .map(s => s.trim());

    return sentences;
  }

  getOverlapSentences(sentences, encoding) {
    const result = [];
    let tokens = 0;

    // Take sentences from the end until we reach overlap size
    for (let i = sentences.length - 1; i >= 0 && tokens < this.chunkOverlap; i--) {
      result.unshift(sentences[i]);
      tokens += encoding.encode(sentences[i]).length;
    }

    return result;
  }
}

module.exports = new Chunker();
