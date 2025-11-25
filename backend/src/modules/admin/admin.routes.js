const express = require('express');
const adminController = require('./admin.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { isSystemAdmin } = require('../../middleware/rbac.middleware');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(isSystemAdmin);

// Statistics
router.get('/stats', adminController.getStats);
router.get('/dashboard', adminController.getDashboard);
router.get('/stats/users-growth', adminController.getUsersGrowth);
router.get('/stats/usage-by-model', adminController.getUsageByModel);
router.get('/stats/top-agents', adminController.getTopAgents);
router.get('/stats/usage-timeline', adminController.getUsageTimeline);

// Users management
router.get('/users', adminController.listUsers);
router.get('/users/:id', adminController.getUser);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Logs
router.get('/logs', adminController.getLogs);

module.exports = router;
