const whitelabelService = require('./whitelabel.service');

class WhitelabelController {
  async getConfig(req, res, next) {
    try {
      const result = await whitelabelService.getConfig(req.user.tenant_id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getConfigByDomain(req, res, next) {
    try {
      const host = req.get('host') || req.query.domain;
      const result = await whitelabelService.getConfigByDomain(host);

      if (!result) {
        return res.json(await whitelabelService.getConfig(null));
      }

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const result = await whitelabelService.update(req.user.tenant_id, req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async validateSubdomain(req, res, next) {
    try {
      const { subdomain } = req.query;
      const isAvailable = await whitelabelService.validateSubdomain(subdomain, req.user.tenant_id);
      res.json({ available: isAvailable });
    } catch (error) {
      next(error);
    }
  }

  async validateCustomDomain(req, res, next) {
    try {
      const { domain } = req.query;
      const isAvailable = await whitelabelService.validateCustomDomain(domain, req.user.tenant_id);
      res.json({ available: isAvailable });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new WhitelabelController();
