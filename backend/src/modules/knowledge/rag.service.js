const { query } = require('../../config/database');
const embeddingsService = require('./embeddings/embeddings.service');
const logger = require('../../utils/logger');

const TOP_K = 5; // Number of similar chunks to retrieve
const SIMILARITY_THRESHOLD = 0.7;

class RagService {
  async search(agentId, queryText, topK = TOP_K) {
    // Generate embedding for query
    const queryEmbedding = await embeddingsService.generateForText(queryText);

    // Search for similar chunks using cosine similarity
    const result = await query(
      `SELECT akc.id, akc.content, akc.chunk_index, akc.metadata,
              aks.source_name, aks.source_type, aks.source_url,
              1 - (akc.embedding <=> $1::vector) as similarity
       FROM agent_knowledge_chunks akc
       JOIN agent_knowledge_sources aks ON akc.source_id = aks.id
       WHERE akc.agent_id = $2
       AND 1 - (akc.embedding <=> $1::vector) > $3
       ORDER BY akc.embedding <=> $1::vector
       LIMIT $4`,
      [`[${queryEmbedding.join(',')}]`, agentId, SIMILARITY_THRESHOLD, topK]
    );

    return result.rows;
  }

  async getContextForQuery(agentId, queryText) {
    const relevantChunks = await this.search(agentId, queryText);

    if (relevantChunks.length === 0) {
      return {
        context: null,
        sources: [],
      };
    }

    // Build context string
    const contextParts = relevantChunks.map((chunk, index) => {
      return `[Source ${index + 1}: ${chunk.source_name}]\n${chunk.content}`;
    });

    const context = contextParts.join('\n\n---\n\n');

    // Build sources for citation
    const sources = relevantChunks.map(chunk => ({
      id: chunk.id,
      name: chunk.source_name,
      type: chunk.source_type,
      url: chunk.source_url,
      similarity: chunk.similarity,
    }));

    return { context, sources };
  }

  buildSystemPromptWithContext(basePrompt, context) {
    if (!context) {
      return basePrompt;
    }

    return `${basePrompt}

## Relevant Knowledge Base Context

Use the following information from the knowledge base to help answer questions. Always cite your sources when using this information.

${context}

---

Remember to:
1. Use the provided context when relevant
2. Cite sources by mentioning the source name
3. If the context doesn't contain the answer, say so
4. Don't make up information not in the context`;
  }

  formatSourceCitations(sources) {
    if (!sources || sources.length === 0) {
      return '';
    }

    const citations = sources.map((source, index) => {
      return `[${index + 1}] ${source.name} (${source.type})`;
    });

    return `\n\n**Sources:**\n${citations.join('\n')}`;
  }
}

module.exports = new RagService();
