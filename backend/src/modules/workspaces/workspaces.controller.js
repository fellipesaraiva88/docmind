const workspacesService = require('./workspaces.service');
const membersService = require('./members.service');
const invitesService = require('./invites.service');

class WorkspacesController {
  // Workspaces
  async list(req, res, next) {
    try {
      const result = await workspacesService.list(req.user.id, req.user.tenant_id, req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const result = await workspacesService.getById(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const result = await workspacesService.create(req.user.id, req.user.tenant_id, req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const result = await workspacesService.update(req.params.id, req.user.id, req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const result = await workspacesService.delete(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async transferOwnership(req, res, next) {
    try {
      const { newOwnerId } = req.body;
      const result = await workspacesService.transferOwnership(req.params.id, req.user.id, newOwnerId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  // Members
  async listMembers(req, res, next) {
    try {
      const result = await membersService.list(req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async addMember(req, res, next) {
    try {
      const { userId, role } = req.body;
      const result = await membersService.add(req.params.id, userId, role, req.user.id);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateMemberRole(req, res, next) {
    try {
      const { role } = req.body;
      const result = await membersService.updateRole(req.params.id, req.params.userId, role, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req, res, next) {
    try {
      const result = await membersService.remove(req.params.id, req.params.userId, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async leave(req, res, next) {
    try {
      const result = await membersService.leave(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  // Invites
  async createInvite(req, res, next) {
    try {
      const { email, role } = req.body;
      const result = await invitesService.create(req.params.id, email, role, req.user.id);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async listInvites(req, res, next) {
    try {
      const result = await invitesService.list(req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async cancelInvite(req, res, next) {
    try {
      const result = await invitesService.cancel(req.params.inviteId, req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getInviteByToken(req, res, next) {
    try {
      const result = await invitesService.getByToken(req.params.token);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async acceptInvite(req, res, next) {
    try {
      const result = await invitesService.accept(req.params.token, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new WorkspacesController();
