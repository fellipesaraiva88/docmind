const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const passport = require('passport');
const path = require('path');

const { errorHandler } = require('./middleware/errorHandler.middleware');
const { rateLimiter } = require('./middleware/rateLimit.middleware');

// Import routes
const authRoutes = require('./modules/auth/auth.routes');
const usersRoutes = require('./modules/users/users.routes');
const workspacesRoutes = require('./modules/workspaces/workspaces.routes');
const agentsRoutes = require('./modules/agents/agents.routes');
const knowledgeRoutes = require('./modules/knowledge/knowledge.routes');
const chatRoutes = require('./modules/chat/chat.routes');
const storageRoutes = require('./modules/storage/storage.routes');
const adminRoutes = require('./modules/admin/admin.routes');
const whitelabelRoutes = require('./modules/whitelabel/whitelabel.routes');

// Initialize passport
require('./config/passport');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:5173'],
  credentials: true
}));

// Rate limiting
app.use(rateLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Passport initialization
app.use(passport.initialize());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
const API_PREFIX = '/api/v1';

app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/users`, usersRoutes);
app.use(`${API_PREFIX}/workspaces`, workspacesRoutes);
app.use(`${API_PREFIX}/agents`, agentsRoutes);
app.use(`${API_PREFIX}/knowledge`, knowledgeRoutes);
app.use(`${API_PREFIX}/conversations`, chatRoutes);
app.use(`${API_PREFIX}/storage`, storageRoutes);
app.use(`${API_PREFIX}/admin`, adminRoutes);
app.use(`${API_PREFIX}/whitelabel`, whitelabelRoutes);

// Serve frontend in production
if (process.env.NODE_ENV === 'production') {
  const frontendPath = path.join(__dirname, '../../frontend/dist');
  app.use(express.static(frontendPath));

  // Handle React routing - serve index.html for all non-API routes
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }
    res.sendFile(path.join(frontendPath, 'index.html'));
  });
}

// 404 handler for API routes
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use(errorHandler);

module.exports = app;
