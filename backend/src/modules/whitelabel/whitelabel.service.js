const { query } = require('../../config/database');
const { NotFoundError, ValidationError } = require('../../middleware/errorHandler.middleware');

class WhitelabelService {
  async getConfig(tenantId) {
    const result = await query(
      `SELECT wc.*, t.name as tenant_name
       FROM whitelabel_configs wc
       JOIN tenants t ON wc.tenant_id = t.id
       WHERE wc.tenant_id = $1 AND wc.is_active = true`,
      [tenantId]
    );

    if (result.rows.length === 0) {
      // Return default config
      return {
        brandName: 'DocMind',
        logoLightUrl: null,
        logoDarkUrl: null,
        faviconUrl: null,
        primaryColor: '#3B82F6',
        secondaryColor: '#1E40AF',
        accentColor: '#60A5FA',
      };
    }

    return this.formatConfig(result.rows[0]);
  }

  async getConfigByDomain(domain) {
    // Check custom domain first
    let result = await query(
      `SELECT wc.*, t.name as tenant_name
       FROM whitelabel_configs wc
       JOIN tenants t ON wc.tenant_id = t.id
       WHERE wc.custom_domain = $1 AND wc.is_active = true`,
      [domain]
    );

    if (result.rows.length === 0) {
      // Check subdomain
      const subdomain = domain.split('.')[0];
      result = await query(
        `SELECT wc.*, t.name as tenant_name
         FROM whitelabel_configs wc
         JOIN tenants t ON wc.tenant_id = t.id
         WHERE wc.subdomain = $1 AND wc.is_active = true`,
        [subdomain]
      );
    }

    if (result.rows.length === 0) {
      return null;
    }

    return this.formatConfig(result.rows[0]);
  }

  async update(tenantId, data) {
    const {
      brandName,
      logoLightUrl,
      logoDarkUrl,
      faviconUrl,
      loginBackgroundUrl,
      primaryColor,
      secondaryColor,
      accentColor,
      subdomain,
      customDomain,
      settings,
    } = data;

    // Check if config exists
    const existing = await query(
      'SELECT id FROM whitelabel_configs WHERE tenant_id = $1',
      [tenantId]
    );

    if (existing.rows.length === 0) {
      // Create new config
      const result = await query(
        `INSERT INTO whitelabel_configs (
          tenant_id, brand_name, logo_light_url, logo_dark_url, favicon_url,
          login_background_url, primary_color, secondary_color, accent_color,
          subdomain, custom_domain, settings
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *`,
        [
          tenantId, brandName, logoLightUrl, logoDarkUrl, faviconUrl,
          loginBackgroundUrl, primaryColor, secondaryColor, accentColor,
          subdomain, customDomain, JSON.stringify(settings || {}),
        ]
      );

      return this.formatConfig(result.rows[0]);
    }

    // Update existing config
    const updates = [];
    const values = [];
    let paramIndex = 1;

    const fieldsMap = {
      brandName: 'brand_name',
      logoLightUrl: 'logo_light_url',
      logoDarkUrl: 'logo_dark_url',
      faviconUrl: 'favicon_url',
      loginBackgroundUrl: 'login_background_url',
      primaryColor: 'primary_color',
      secondaryColor: 'secondary_color',
      accentColor: 'accent_color',
      subdomain: 'subdomain',
      customDomain: 'custom_domain',
    };

    for (const [key, dbField] of Object.entries(fieldsMap)) {
      if (data[key] !== undefined) {
        updates.push(`${dbField} = $${paramIndex++}`);
        values.push(data[key]);
      }
    }

    if (settings !== undefined) {
      updates.push(`settings = $${paramIndex++}`);
      values.push(JSON.stringify(settings));
    }

    if (updates.length === 0) {
      throw new ValidationError('No fields to update');
    }

    updates.push('updated_at = NOW()');
    values.push(tenantId);

    const result = await query(
      `UPDATE whitelabel_configs SET ${updates.join(', ')} WHERE tenant_id = $${paramIndex} RETURNING *`,
      values
    );

    return this.formatConfig(result.rows[0]);
  }

  async validateSubdomain(subdomain, tenantId) {
    // Check if subdomain is available
    const result = await query(
      'SELECT id FROM whitelabel_configs WHERE subdomain = $1 AND tenant_id != $2',
      [subdomain, tenantId]
    );

    return result.rows.length === 0;
  }

  async validateCustomDomain(domain, tenantId) {
    // Check if domain is available
    const result = await query(
      'SELECT id FROM whitelabel_configs WHERE custom_domain = $1 AND tenant_id != $2',
      [domain, tenantId]
    );

    return result.rows.length === 0;
  }

  formatConfig(row) {
    return {
      id: row.id,
      tenantId: row.tenant_id,
      tenantName: row.tenant_name,
      brandName: row.brand_name,
      logoLightUrl: row.logo_light_url,
      logoDarkUrl: row.logo_dark_url,
      faviconUrl: row.favicon_url,
      loginBackgroundUrl: row.login_background_url,
      primaryColor: row.primary_color,
      secondaryColor: row.secondary_color,
      accentColor: row.accent_color,
      subdomain: row.subdomain,
      customDomain: row.custom_domain,
      settings: row.settings,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

module.exports = new WhitelabelService();
