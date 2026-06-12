const ApiError = require('../utils/ApiError');

function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Rota ${req.method} ${req.originalUrl} não encontrada.`));
}

module.exports = notFoundHandler;
