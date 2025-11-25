const multer = require('multer');
const path = require('path');
const { ValidationError } = require('./errorHandler.middleware');

// Allowed file types for knowledge base
const ALLOWED_KNOWLEDGE_TYPES = {
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'text/plain': 'txt',
  'text/markdown': 'md',
};

// Allowed image types
const ALLOWED_IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
};

// Memory storage for processing
const storage = multer.memoryStorage();

// File filter for knowledge documents
const knowledgeFilter = (req, file, cb) => {
  if (ALLOWED_KNOWLEDGE_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new ValidationError(`Invalid file type. Allowed: ${Object.keys(ALLOWED_KNOWLEDGE_TYPES).join(', ')}`), false);
  }
};

// File filter for images
const imageFilter = (req, file, cb) => {
  if (ALLOWED_IMAGE_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new ValidationError(`Invalid image type. Allowed: ${Object.keys(ALLOWED_IMAGE_TYPES).join(', ')}`), false);
  }
};

// Upload middleware for knowledge documents (max 10MB)
const uploadKnowledge = multer({
  storage,
  fileFilter: knowledgeFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
}).single('file');

// Upload middleware for images (max 5MB)
const uploadImage = multer({
  storage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
}).single('image');

// Wrapper to handle multer errors
function handleUpload(uploadMiddleware) {
  return (req, res, next) => {
    uploadMiddleware(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new ValidationError('File too large'));
        }
        return next(new ValidationError(err.message));
      }
      if (err) {
        return next(err);
      }
      next();
    });
  };
}

module.exports = {
  uploadKnowledge: handleUpload(uploadKnowledge),
  uploadImage: handleUpload(uploadImage),
  ALLOWED_KNOWLEDGE_TYPES,
  ALLOWED_IMAGE_TYPES,
};
