const express = require('express');
const storageController = require('./storage.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { uploadImage } = require('../../middleware/upload.middleware');

const router = express.Router();

router.use(authenticate);

router.post('/upload', uploadImage, storageController.upload);
router.get('/', storageController.list);
router.get('/:id', storageController.getById);
router.get('/:id/url', storageController.getDownloadUrl);
router.delete('/:id', storageController.delete);

module.exports = router;
