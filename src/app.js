const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const openapi = require('./swagger/openapi.json');
const { apiKeyAuth } = require('./middlewares/auth');
const { errorHandler } = require('./middlewares/errorHandler');
const { DocumentRepository } = require('./repositories/documentRepository');
const { DocumentService } = require('./services/documentService');
const { createDocumentRouter } = require('./routes/documentRoutes');

function createApp(pool) {
  const app = express();
  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '2mb' }));
  app.use(morgan('combined'));

  app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
  });

  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));

  const repository = new DocumentRepository(pool);
  const service = new DocumentService(repository);
  app.use('/api/v1', apiKeyAuth, createDocumentRouter(service));

  app.use((req, res) => res.status(404).json({ error: 'NOT_FOUND', message: 'Route not found' }));
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
