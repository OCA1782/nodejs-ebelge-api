const { config } = require('../config');

function apiKeyAuth(req, res, next) {
  const apiKey = req.header('x-api-key');
  if (!apiKey || apiKey !== config.apiKey) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Missing or invalid x-api-key header'
    });
  }
  next();
}

module.exports = { apiKeyAuth };
