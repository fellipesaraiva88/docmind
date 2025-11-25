const usersService = require('./users.service');

class UsersController {
  async list(req, res, next) {
    try {
      const result = await usersService.list(req.user.tenant_id, req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const result = await usersService.getById(req.params.id, req.user.tenant_id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const result = await usersService.update(req.params.id, req.user.tenant_id, req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateRoles(req, res, next) {
    try {
      const { roles } = req.body;
      const result = await usersService.updateRoles(req.params.id, req.user.tenant_id, roles);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const result = await usersService.delete(req.params.id, req.user.tenant_id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getActivity(req, res, next) {
    try {
      const result = await usersService.getActivity(req.params.id, req.user.tenant_id, req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UsersController();
