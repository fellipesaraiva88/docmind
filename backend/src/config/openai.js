const OpenAI = require('openai');
const env = require('./environment');

const openai = new OpenAI({
  apiKey: env.openaiApiKey,
});

// Chat completion
async function chatCompletion(messages, options = {}) {
  const response = await openai.chat.completions.create({
    model: options.model || env.openaiChatModel,
    messages,
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens ?? 2048,
    ...options,
  });

  return {
    content: response.choices[0].message.content,
    usage: response.usage,
    model: response.model,
  };
}

// Generate embeddings
async function generateEmbedding(text) {
  const response = await openai.embeddings.create({
    model: env.openaiEmbeddingModel,
    input: text,
  });

  return {
    embedding: response.data[0].embedding,
    usage: response.usage,
  };
}

// Generate embeddings for multiple texts
async function generateEmbeddings(texts) {
  const response = await openai.embeddings.create({
    model: env.openaiEmbeddingModel,
    input: texts,
  });

  return {
    embeddings: response.data.map(d => d.embedding),
    usage: response.usage,
  };
}

module.exports = {
  openai,
  chatCompletion,
  generateEmbedding,
  generateEmbeddings,
};
