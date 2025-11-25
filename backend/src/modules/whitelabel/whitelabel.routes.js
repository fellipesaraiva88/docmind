const express = require('express');
const whitelabelController = require('./whitelabel.controller');
const { authenticate, optionalAuth } = require('../../middleware/auth.middleware');

const router = express.Router();

// Public route - get config by domain (for login page customization)
router.get('/public', whitelabelController.getConfigByDomain);

// Protected routes
router.use(authenticate);

router.get('/', whitelabelController.getConfig);
router.put('/', whitelabelController.update);
router.get('/validate-subdomain', whitelabelController.validateSubdomain);
router.get('/validate-domain', whitelabelController.validateCustomDomain);

module.exports = router;
