function normalizeSequelizeError(err) {
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return {
      statusCode: 400,
      message: err.errors.map((item) => item.message).join('; ')
    };
  }

  if (err.name === 'SequelizeDatabaseError') {
    return {
      statusCode: 500,
      message: 'Erro de banco de dados.'
    };
  }

  return null;
}

function errorHandler(err, req, res, next) {
  const sequelizeError = normalizeSequelizeError(err);
  const statusCode = sequelizeError ? sequelizeError.statusCode : err.statusCode || 500;
  const message = sequelizeError ? sequelizeError.message : err.message || 'Erro interno do servidor.';

  const response = {
    sucesso: false,
    erro: {
      statusCode,
      mensagem: message
    }
  };

  if (process.env.NODE_ENV !== 'production' && err.stack) {
    response.erro.stack = err.stack.split('\n').slice(0, 8);
  }

  if (statusCode >= 500) {
    console.error('[ERRO]', err);
  }

  res.status(statusCode).json(response);
}

module.exports = errorHandler;
