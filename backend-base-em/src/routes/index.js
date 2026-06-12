const express = require('express');
const leituraRoutes = require('./leituraRoutes');

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({
    sucesso: true,
    nome: 'backend-base-em',
    mensagem: 'API RESTful de leituras ambientais em arquitetura N-Camadas.',
    endpoints: {
      health: '/api/health',
      leituras: '/api/leituras'
    }
  });
});

router.get('/health', (req, res) => {
  res.status(200).json({
    sucesso: true,
    status: 'online',
    nome: 'backend-base-em',
    timestamp: new Date().toISOString()
  });
});

router.use('/leituras', leituraRoutes);

module.exports = router;
