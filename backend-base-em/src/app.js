const express = require('express');
const cors = require('cors');

const apiRoutes = require('./routes');
const notFoundHandler = require('./middlewares/notFoundHandler');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.status(200).json({
    sucesso: true,
    nome: 'backend-base-em',
    mensagem: 'API RESTful de leituras ambientais.',
    api: '/api',
    health: '/api/health'
  });
});

app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
