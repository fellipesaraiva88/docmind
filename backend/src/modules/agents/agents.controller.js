const agentsService = require('./agents.service');

class AgentsController {
  async list(req, res, next) {
    try {
      const result = await agentsService.list(req.user.id, req.user.tenant_id, req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const result = await agentsService.getById(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const result = await agentsService.create(req.user.id, req.user.tenant_id, req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const result = await agentsService.update(req.params.id, req.user.id, req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const result = await agentsService.delete(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getMetrics(req, res, next) {
    try {
      const result = await agentsService.getMetrics(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AgentsController();
