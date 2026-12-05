class AppError extends Error {
  constructor(status, message, detalles = []) {
    super(message);
    this.status = status;
    this.detalles = detalles;
  }
}

function manejadorErrores(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (!(error instanceof AppError)) console.error(error);
  res.status(status).json({
    error: error instanceof AppError ? error.message : 'Error interno del servicio',
    detalles: error instanceof AppError ? error.detalles : [],
  });
}

module.exports = { AppError, manejadorErrores };
