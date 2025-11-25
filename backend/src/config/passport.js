const passport = require('passport');
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const env = require('./environment');
const { query } = require('./database');

// JWT Strategy
const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: env.jwtSecret,
};

passport.use(
  new JwtStrategy(jwtOptions, async (payload, done) => {
    try {
      const result = await query(
        `SELECT u.*, array_agg(r.name) as roles
         FROM users u
         LEFT JOIN user_roles ur ON u.id = ur.user_id
         LEFT JOIN roles r ON ur.role_id = r.id
         WHERE u.id = $1 AND u.deleted_at IS NULL AND u.is_active = true
         GROUP BY u.id`,
        [payload.userId]
      );

      if (result.rows.length === 0) {
        return done(null, false);
      }

      const user = result.rows[0];
      user.roles = user.roles.filter(r => r !== null);

      return done(null, user);
    } catch (error) {
      return done(error, false);
    }
  })
);

// Google OAuth Strategy
if (env.googleClientId && env.googleClientSecret) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: env.googleClientId,
        clientSecret: env.googleClientSecret,
        callbackURL: env.googleCallbackUrl,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Check if user exists
          let result = await query(
            'SELECT * FROM users WHERE google_id = $1',
            [profile.id]
          );

          if (result.rows.length > 0) {
            // Update existing user
            await query(
              `UPDATE users SET
                name = $1,
                avatar_url = $2,
                last_login_at = NOW(),
                updated_at = NOW()
               WHERE google_id = $3`,
              [profile.displayName, profile.photos?.[0]?.value, profile.id]
            );
            return done(null, result.rows[0]);
          }

          // Get default tenant
          const tenantResult = await query(
            "SELECT id FROM tenants WHERE slug = 'default'"
          );
          const tenantId = tenantResult.rows[0]?.id;

          // Create new user
          result = await query(
            `INSERT INTO users (tenant_id, email, name, avatar_url, google_id, email_verified)
             VALUES ($1, $2, $3, $4, $5, true)
             RETURNING *`,
            [
              tenantId,
              profile.emails?.[0]?.value,
              profile.displayName,
              profile.photos?.[0]?.value,
              profile.id,
            ]
          );

          const user = result.rows[0];

          // Assign default role (member)
          await query(
            `INSERT INTO user_roles (user_id, role_id, tenant_id)
             SELECT $1, id, $2 FROM roles WHERE name = 'member'`,
            [user.id, tenantId]
          );

          // Create default workspace
          await query(
            `INSERT INTO workspaces (tenant_id, owner_id, name, is_default)
             VALUES ($1, $2, 'Meu Workspace', true)`,
            [tenantId, user.id]
          );

          return done(null, user);
        } catch (error) {
          return done(error, false);
        }
      }
    )
  );
}

module.exports = passport;
