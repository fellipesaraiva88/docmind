const storageService = require('./storage.service');

class StorageController {
  async upload(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const result = await storageService.upload(
        req.user.id,
        req.user.tenant_id,
        req.file,
        req.body
      );

      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async list(req, res, next) {
    try {
      const result = await storageService.list(req.user.tenant_id, req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const result = await storageService.getById(req.params.id, req.user.tenant_id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getDownloadUrl(req, res, next) {
    try {
      const expiresIn = parseInt(req.query.expiresIn, 10) || 3600;
      const result = await storageService.getDownloadUrl(req.params.id, req.user.tenant_id, expiresIn);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const result = await storageService.delete(req.params.id, req.user.tenant_id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new StorageController();
