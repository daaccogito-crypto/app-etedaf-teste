const { isProduction } = require('../config/appConfig');
const logger = require('../utils/logger');
const AppError = require('../utils/AppError');

function notFoundHandler(req, res) {
  res.status(404).json({
    code: 'NOT_FOUND',
    message: 'Rota não encontrada',
    error: 'Rota não encontrada',
  });
}

function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      code: err.code,
      message: err.message,
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err?.message === 'Não permitido por CORS') {
    return res.status(403).json({
      code: 'CORS_FORBIDDEN',
      message: 'Origem não permitida por CORS',
      error: 'Origem não permitida por CORS',
    });
  }

  logger.error({ err: { name: err?.name, message: err?.message } }, 'Erro não tratado no servidor');

  return res.status(500).json({
    code: 'INTERNAL_ERROR',
    message: isProduction ? 'Erro interno no servidor' : err?.message || 'Erro interno no servidor',
    error: 'Erro interno no servidor',
  });
}

module.exports = {
  errorHandler,
  notFoundHandler,
};
