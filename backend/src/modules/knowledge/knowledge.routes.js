const express = require('express');
const knowledgeController = require('./knowledge.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { uploadKnowledge } = require('../../middleware/upload.middleware');

const router = express.Router();

router.use(authenticate);

// Knowledge sources for an agent
router.get('/:agentId', knowledgeController.listSources);
router.get('/:agentId/sources/:sourceId', knowledgeController.getSource);
router.post('/:agentId/upload', uploadKnowledge, knowledgeController.uploadDocument);
router.post('/:agentId/url', knowledgeController.addUrl);
router.post('/:agentId/youtube', knowledgeController.addYoutube);
router.delete('/:agentId/sources/:sourceId', knowledgeController.deleteSource);

module.exports = router;
