const express = require('express');
const agentsController = require('./agents.controller');
const { authenticate } = require('../../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate);

router.get('/', agentsController.list);
router.post('/', agentsController.create);
router.get('/:id', agentsController.getById);
router.put('/:id', agentsController.update);
router.delete('/:id', agentsController.delete);
router.get('/:id/metrics', agentsController.getMetrics);

module.exports = router;
