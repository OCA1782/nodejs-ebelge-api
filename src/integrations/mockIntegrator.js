const { randomUUID } = require('uuid');

async function sendDocument(document) {
  return {
    success: true,
    provider: 'MOCK_PROVIDER',
    trackingId: `TRK-${randomUUID()}`,
    providerStatus: 'ACCEPTED',
    message: `${document.type} accepted by mock integration adapter`,
    acceptedAt: new Date().toISOString()
  };
}

module.exports = { sendDocument };
