const authService = require('./auth.service');
const env = require('../../config/environment');

class AuthController {
  async register(req, res, next) {
    try {
      const { email, password, name } = req.body;
      const tenantId = req.tenantId;

      const result = await authService.register({ email, password, name, tenantId });

      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const tenantId = req.tenantId;

      const result = await authService.login({ email, password, tenantId });

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.body;

      const result = await authService.refreshToken(refreshToken);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      const tenantId = req.tenantId;

      const result = await authService.forgotPassword(email, tenantId);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async resetPassword(req, res, next) {
    try {
      const { token, password } = req.body;

      const result = await authService.resetPassword(token, password);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req, res, next) {
    try {
      const result = await authService.getProfile(req.user.id);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const { name, avatarUrl } = req.body;

      const result = await authService.updateProfile(req.user.id, { name, avatarUrl });

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;

      const result = await authService.changePassword(req.user.id, currentPassword, newPassword);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  // Google OAuth callback
  async googleCallback(req, res, next) {
    try {
      const user = req.user;

      const token = require('../../utils/jwt.utils').signToken({
        userId: user.id,
        tenantId: user.tenant_id,
      });

      const refreshToken = require('../../utils/jwt.utils').signRefreshToken({
        userId: user.id,
        tenantId: user.tenant_id,
      });

      // Redirect to frontend with tokens
      res.redirect(`${env.frontendUrl}/auth/callback?token=${token}&refreshToken=${refreshToken}`);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
