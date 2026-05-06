function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.code === '22P02') {
    return res.status(400).json({ error: 'INVALID_ID', message: 'Invalid UUID format' });
  }

  if (err.code === '23505') {
    return res.status(409).json({ error: 'CONFLICT', message: 'Unique constraint violation' });
  }

  res.status(err.statusCode || 500).json({
    error: err.code || 'INTERNAL_SERVER_ERROR',
    message: err.message || 'Unexpected server error'
  });
}

module.exports = { errorHandler };
