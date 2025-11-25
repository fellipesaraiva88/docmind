const { query } = require('../config/database');
const { NotFoundError } = require('./errorHandler.middleware');

// Extract tenant from user or domain
async function extractTenant(req, res, next) {
  try {
    let tenantId = null;

    // First try to get tenant from authenticated user
    if (req.user?.tenant_id) {
      tenantId = req.user.tenant_id;
    } else {
      // Try to get tenant from custom domain or subdomain
      const host = req.get('host');

      if (host) {
        // Check for custom domain
        let result = await query(
          'SELECT tenant_id FROM whitelabel_configs WHERE custom_domain = $1 AND is_active = true',
          [host]
        );

        if (result.rows.length > 0) {
          tenantId = result.rows[0].tenant_id;
        } else {
          // Check for subdomain
          const subdomain = host.split('.')[0];
          result = await query(
            'SELECT tenant_id FROM whitelabel_configs WHERE subdomain = $1 AND is_active = true',
            [subdomain]
          );

          if (result.rows.length > 0) {
            tenantId = result.rows[0].tenant_id;
          }
        }
      }

      // Fallback to default tenant
      if (!tenantId) {
        const result = await query(
          "SELECT id FROM tenants WHERE slug = 'default'"
        );
        tenantId = result.rows[0]?.id;
      }
    }

    if (!tenantId) {
      return next(new NotFoundError('Tenant not found'));
    }

    req.tenantId = tenantId;
    next();
  } catch (error) {
    next(error);
  }
}

// Require tenant context
function requireTenant(req, res, next) {
  if (!req.tenantId && !req.user?.tenant_id) {
    return next(new NotFoundError('Tenant context required'));
  }

  req.tenantId = req.tenantId || req.user?.tenant_id;
  next();
}

module.exports = {
  extractTenant,
  requireTenant,
};
