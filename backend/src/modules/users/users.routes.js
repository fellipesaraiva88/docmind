const express = require('express');
const usersController = require('./users.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { isSystemAdmin } = require('../../middleware/rbac.middleware');

const router = express.Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(isSystemAdmin);

router.get('/', usersController.list);
router.get('/:id', usersController.getById);
router.put('/:id', usersController.update);
router.put('/:id/roles', usersController.updateRoles);
router.delete('/:id', usersController.delete);
router.get('/:id/activity', usersController.getActivity);

module.exports = router;
