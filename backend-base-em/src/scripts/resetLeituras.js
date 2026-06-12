require('dotenv').config();

const ensureDatabase = require('../config/ensureDatabase');
const { sequelize } = require('../models');
const leituraService = require('../services/leituraService');

async function resetLeituras() {
  await ensureDatabase();
  const totalRemovido = await leituraService.deleteAll();

  return {
    total_removido: totalRemovido,
    identidade_reiniciada: true
  };
}

async function main() {
  try {
    const result = await resetLeituras();
    console.log('Reset da tabela leituras concluído.');
    console.table(result);
  } catch (err) {
    console.error('Falha ao resetar leituras.', err.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

if (require.main === module) {
  main();
}

module.exports = resetLeituras;
