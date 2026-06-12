require('dotenv').config();

const app = require('./app');
const ensureDatabase = require('./config/ensureDatabase');

const port = Number(process.env.PORT || 3000);

async function startServer() {
  try {
    const databaseStatus = await ensureDatabase();

    app.listen(port, () => {
      console.log(`API backend-base-em online na porta ${port}.`);
      console.log(`Banco ${databaseStatus.database} verificado. Criado agora: ${databaseStatus.created ? 'sim' : 'não'}.`);
      console.log(`Health check: http://localhost:${port}/api/health`);
    });
  } catch (err) {
    console.error('Falha ao iniciar aplicação.', err);
    process.exit(1);
  }
}

startServer();
