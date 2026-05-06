const express = require('express');
const { validateBody, validateQuery } = require('../middlewares/validate');
const { createDocumentSchema, cancelDocumentSchema, listQuerySchema } = require('../validators/documentSchemas');

function createDocumentRouter(documentService) {
  const router = express.Router();

  router.get('/types', (req, res) => {
    res.json({ data: ['E_FATURA', 'E_ARSIV', 'E_ADISYON', 'E_SMM', 'E_MM'] });
  });

  router.post('/documents', validateBody(createDocumentSchema), async (req, res, next) => {
    try {
      const document = await documentService.create(req.body);
      res.status(201).json({ data: document });
    } catch (err) {
      next(err);
    }
  });

  router.get('/documents', validateQuery(listQuerySchema), async (req, res, next) => {
    try {
      const documents = await documentService.list(req.query);
      res.json({ data: documents, paging: { limit: req.query.limit, offset: req.query.offset } });
    } catch (err) {
      next(err);
    }
  });

  router.get('/documents/:id', async (req, res, next) => {
    try {
      const document = await documentService.get(req.params.id);
      res.json({ data: document });
    } catch (err) {
      next(err);
    }
  });

  router.post('/documents/:id/send', async (req, res, next) => {
    try {
      const document = await documentService.send(req.params.id);
      res.json({ data: document });
    } catch (err) {
      next(err);
    }
  });

  router.post('/documents/:id/cancel', validateBody(cancelDocumentSchema), async (req, res, next) => {
    try {
      const document = await documentService.cancel(req.params.id, req.body.reason);
      res.json({ data: document });
    } catch (err) {
      next(err);
    }
  });

  router.get('/documents/:id/ubl', async (req, res, next) => {
    try {
      const xml = await documentService.getUbl(req.params.id);
      res.type('application/xml').send(xml);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createDocumentRouter };
