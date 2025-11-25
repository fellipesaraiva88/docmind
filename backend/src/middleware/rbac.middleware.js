const { ForbiddenError } = require('./errorHandler.middleware');
const { query } = require('../config/database');

// Check if user has any of the required roles
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ForbiddenError('Authentication required'));
    }

    const userRoles = req.user.roles || [];
    const hasRole = roles.some(role => userRoles.includes(role));

    if (!hasRole) {
      return next(new ForbiddenError(`Required role: ${roles.join(' or ')}`));
    }

    next();
  };
}

// Check if user is system admin
function isSystemAdmin(req, res, next) {
  if (!req.user) {
    return next(new ForbiddenError('Authentication required'));
  }

  const userRoles = req.user.roles || [];
  if (!userRoles.includes('admin')) {
    return next(new ForbiddenError('Admin access required'));
  }

  next();
}

// Check workspace permission
function requireWorkspaceRole(...roles) {
  return async (req, res, next) => {
    try {
      const workspaceId = req.params.workspaceId || req.params.id || req.body.workspaceId;

      if (!workspaceId) {
        return next(new ForbiddenError('Workspace ID required'));
      }

      const result = await query(
        `SELECT wm.role, w.owner_id
         FROM workspace_members wm
         JOIN workspaces w ON w.id = wm.workspace_id
         WHERE wm.workspace_id = $1 AND wm.user_id = $2`,
        [workspaceId, req.user.id]
      );

      // Check if user is workspace owner
      if (result.rows.length === 0) {
        const ownerCheck = await query(
          'SELECT id FROM workspaces WHERE id = $1 AND owner_id = $2',
          [workspaceId, req.user.id]
        );

        if (ownerCheck.rows.length > 0) {
          req.workspaceRole = 'owner';
          return next();
        }

        return next(new ForbiddenError('Not a member of this workspace'));
      }

      const memberRole = result.rows[0].role;
      const hasRole = roles.length === 0 || roles.includes(memberRole);

      if (!hasRole) {
        return next(new ForbiddenError(`Required workspace role: ${roles.join(' or ')}`));
      }

      req.workspaceRole = memberRole;
      next();
    } catch (error) {
      next(error);
    }
  };
}

// Check if user owns resource
function requireOwnership(resourceType) {
  return async (req, res, next) => {
    try {
      const resourceId = req.params.id;
      let tableName;
      let ownerColumn = 'owner_id';

      switch (resourceType) {
        case 'agent':
          tableName = 'agents';
          break;
        case 'conversation':
          tableName = 'conversations';
          ownerColumn = 'user_id';
          break;
        case 'workspace':
          tableName = 'workspaces';
          break;
        default:
          return next(new ForbiddenError('Invalid resource type'));
      }

      const result = await query(
        `SELECT ${ownerColumn} FROM ${tableName} WHERE id = $1 AND deleted_at IS NULL`,
        [resourceId]
      );

      if (result.rows.length === 0) {
        return next(new ForbiddenError('Resource not found'));
      }

      const ownerId = result.rows[0][ownerColumn];

      // Allow if user is owner or system admin
      if (ownerId !== req.user.id && !req.user.roles?.includes('admin')) {
        return next(new ForbiddenError('You do not own this resource'));
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

module.exports = {
  requireRole,
  isSystemAdmin,
  requireWorkspaceRole,
  requireOwnership,
};
