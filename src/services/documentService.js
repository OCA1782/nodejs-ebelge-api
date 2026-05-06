const { calculateTotals } = require('../utils/money');
const { generateDocumentNo } = require('../utils/documentNo');
const { sendDocument } = require('../integrations/mockIntegrator');
const { buildUblLikeXml } = require('./ublService');

class DocumentService {
  constructor(repository) {
    this.repository = repository;
  }

  async create(input) {
    const totals = calculateTotals(input.lines);
    const documentNo = generateDocumentNo(input.type);
    return this.repository.create(input, totals, documentNo);
  }

  async list(filter) {
    return this.repository.list(filter);
  }

  async get(id) {
    const document = await this.repository.getById(id);
    if (!document) {
      const err = new Error('Document not found');
      err.statusCode = 404;
      err.code = 'DOCUMENT_NOT_FOUND';
      throw err;
    }
    return document;
  }

  async send(id) {
    const document = await this.get(id);
    if (document.status !== 'DRAFT' && document.status !== 'FAILED') {
      const err = new Error(`Only DRAFT or FAILED documents can be sent. Current status: ${document.status}`);
      err.statusCode = 409;
      err.code = 'INVALID_DOCUMENT_STATUS';
      throw err;
    }

    const integrationResult = await sendDocument(document);
    if (!integrationResult.success) {
      return this.repository.markAsFailed(id, integrationResult.message || 'Integration failed', integrationResult);
    }
    return this.repository.markAsSent(id, integrationResult);
  }

  async cancel(id, reason) {
    const document = await this.get(id);
    if (document.status === 'CANCELLED') {
      const err = new Error('Document is already cancelled');
      err.statusCode = 409;
      err.code = 'ALREADY_CANCELLED';
      throw err;
    }
    return this.repository.cancel(id, reason);
  }

  async getUbl(id) {
    const document = await this.get(id);
    return buildUblLikeXml(document);
  }
}

module.exports = { DocumentService };
