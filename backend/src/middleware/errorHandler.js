export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  console.error(error);
  if (error?.name === 'ValidationError') {
    return res.status(400).json({ message: 'Validation failed.', errors: Object.values(error.errors).map((item) => item.message) });
  }
  if (error?.code === 11000) return res.status(409).json({ message: 'A record with this value already exists.' });
  if (error?.name === 'MulterError') return res.status(400).json({ message: error.message });
  const status = error.status || 500;
  res.status(status).json({ message: status === 500 ? 'Unexpected server error.' : error.message });
}
