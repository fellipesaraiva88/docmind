const adminService = require('./admin.service');
const statisticsService = require('./statistics.service');
const usersService = require('../users/users.service');

class AdminController {
  // Stats
  async getStats(req, res, next) {
    try {
      const result = await adminService.getStats(req.user.tenant_id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getDashboard(req, res, next) {
    try {
      const result = await statisticsService.getDashboardStats(req.user.tenant_id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getUsersGrowth(req, res, next) {
    try {
      const days = parseInt(req.query.days, 10) || 30;
      const result = await adminService.getUsersGrowth(req.user.tenant_id, days);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getUsageByModel(req, res, next) {
    try {
      const days = parseInt(req.query.days, 10) || 30;
      const result = await adminService.getUsageByModel(req.user.tenant_id, days);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTopAgents(req, res, next) {
    try {
      const limit = parseInt(req.query.limit, 10) || 10;
      const result = await adminService.getTopAgents(req.user.tenant_id, limit);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getUsageTimeline(req, res, next) {
    try {
      const days = parseInt(req.query.days, 10) || 30;
      const result = await statisticsService.getUsageTimeline(req.user.tenant_id, days);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  // Users management
  async listUsers(req, res, next) {
    try {
      const result = await usersService.list(req.user.tenant_id, req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getUser(req, res, next) {
    try {
      const result = await usersService.getById(req.params.id, req.user.tenant_id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateUser(req, res, next) {
    try {
      const result = await usersService.update(req.params.id, req.user.tenant_id, req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteUser(req, res, next) {
    try {
      const result = await usersService.delete(req.params.id, req.user.tenant_id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  // Logs
  async getLogs(req, res, next) {
    try {
      const result = await adminService.getLogs(req.user.tenant_id, req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminController();
