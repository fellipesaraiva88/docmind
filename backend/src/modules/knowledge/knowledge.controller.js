const knowledgeService = require('./knowledge.service');
const agentsService = require('../agents/agents.service');

class KnowledgeController {
  async listSources(req, res, next) {
    try {
      // Verify agent access
      await agentsService.getById(req.params.agentId, req.user.id);

      const result = await knowledgeService.listSources(req.params.agentId, req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getSource(req, res, next) {
    try {
      const result = await knowledgeService.getSource(req.params.sourceId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async uploadDocument(req, res, next) {
    try {
      // Verify agent ownership
      const agent = await agentsService.getById(req.params.agentId, req.user.id);
      if (agent.owner_id !== req.user.id) {
        return res.status(403).json({ error: 'Only owner can add knowledge' });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const source = await knowledgeService.uploadDocument(req.params.agentId, req.file);

      // Queue processing job (would use BullMQ in production)
      // For now, we'll process inline (not recommended for production)
      setImmediate(async () => {
        try {
          const processJob = require('../../jobs/embeddings.job');
          await processJob.processSource(source.id);
        } catch (error) {
          console.error('Error processing document:', error);
        }
      });

      res.status(201).json(source);
    } catch (error) {
      next(error);
    }
  }

  async addUrl(req, res, next) {
    try {
      const agent = await agentsService.getById(req.params.agentId, req.user.id);
      if (agent.owner_id !== req.user.id) {
        return res.status(403).json({ error: 'Only owner can add knowledge' });
      }

      const { url, title } = req.body;
      const source = await knowledgeService.addUrl(req.params.agentId, url, title);

      // Queue processing
      setImmediate(async () => {
        try {
          const processJob = require('../../jobs/embeddings.job');
          await processJob.processSource(source.id);
        } catch (error) {
          console.error('Error processing URL:', error);
        }
      });

      res.status(201).json(source);
    } catch (error) {
      next(error);
    }
  }

  async addYoutube(req, res, next) {
    try {
      const agent = await agentsService.getById(req.params.agentId, req.user.id);
      if (agent.owner_id !== req.user.id) {
        return res.status(403).json({ error: 'Only owner can add knowledge' });
      }

      const { url } = req.body;
      const source = await knowledgeService.addYoutube(req.params.agentId, url);

      // Queue processing
      setImmediate(async () => {
        try {
          const processJob = require('../../jobs/embeddings.job');
          await processJob.processSource(source.id);
        } catch (error) {
          console.error('Error processing YouTube:', error);
        }
      });

      res.status(201).json(source);
    } catch (error) {
      next(error);
    }
  }

  async deleteSource(req, res, next) {
    try {
      const agent = await agentsService.getById(req.params.agentId, req.user.id);
      if (agent.owner_id !== req.user.id) {
        return res.status(403).json({ error: 'Only owner can delete knowledge' });
      }

      const result = await knowledgeService.deleteSource(req.params.sourceId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new KnowledgeController();
