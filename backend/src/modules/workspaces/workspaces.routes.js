const express = require('express');
const workspacesController = require('./workspaces.controller');
const { authenticate, optionalAuth } = require('../../middleware/auth.middleware');
const { requireWorkspaceRole } = require('../../middleware/rbac.middleware');

const router = express.Router();

// Public invite routes
router.get('/invites/:token', workspacesController.getInviteByToken);
router.post('/invites/:token/accept', authenticate, workspacesController.acceptInvite);

// Protected routes
router.use(authenticate);

// Workspace CRUD
router.get('/', workspacesController.list);
router.post('/', workspacesController.create);
router.get('/:id', workspacesController.getById);
router.put('/:id', requireWorkspaceRole('owner', 'admin'), workspacesController.update);
router.delete('/:id', workspacesController.delete);
router.post('/:id/transfer', workspacesController.transferOwnership);

// Members
router.get('/:id/members', requireWorkspaceRole(), workspacesController.listMembers);
router.post('/:id/members', requireWorkspaceRole('owner', 'admin'), workspacesController.addMember);
router.put('/:id/members/:userId/role', requireWorkspaceRole('owner', 'admin'), workspacesController.updateMemberRole);
router.delete('/:id/members/:userId', requireWorkspaceRole('owner', 'admin'), workspacesController.removeMember);
router.post('/:id/leave', workspacesController.leave);

// Invites
router.get('/:id/invites', requireWorkspaceRole('owner', 'admin'), workspacesController.listInvites);
router.post('/:id/invites', requireWorkspaceRole('owner', 'admin'), workspacesController.createInvite);
router.delete('/:id/invites/:inviteId', requireWorkspaceRole('owner', 'admin'), workspacesController.cancelInvite);

module.exports = router;
