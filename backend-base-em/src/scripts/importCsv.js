require('dotenv').config();

const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

const ensureDatabase = require('../config/ensureDatabase');
const { sequelize } = require('../models');
const LeituraRequestDTO = require('../dtos/LeituraRequestDTO');
const leituraService = require('../services/leituraService');

const defaultCsvPath = path.resolve(__dirname, '../../data/em.csv');
const csvPath = path.resolve(process.argv[2] || defaultCsvPath);
const batchSize = Number(process.env.CSV_BATCH_SIZE || 100);

async function flushBatch(batch, stats) {
  if (batch.length === 0) {
    return;
  }

  const created = await leituraService.bulkCreateFromDTOs(batch);
  stats.importados += created.length;
  batch.length = 0;
}

async function importCsv(filePath) {
  await ensureDatabase();

  if (!fs.existsSync(filePath)) {
    throw new Error(`Arquivo CSV não encontrado: ${filePath}`);
  }

  const stats = {
    arquivo: filePath,
    lidos: 0,
    validos: 0,
    invalidos: 0,
    importados: 0
  };

  const batch = [];

  return new Promise((resolve, reject) => {
    const stream = fs
      .createReadStream(filePath)
      .pipe(csv({
        separator: ',',
        mapHeaders: ({ header }) => header.trim(),
        mapValues: ({ value }) => (typeof value === 'string' ? value.trim() : value)
      }));

    stream.on('data', (row) => {
      stream.pause();

      Promise.resolve()
        .then(async () => {
          stats.lidos += 1;

          try {
            const dto = LeituraRequestDTO.fromCsv(row);
            batch.push(dto);
            stats.validos += 1;

            if (batch.length >= batchSize) {
              await flushBatch(batch, stats);
            }
          } catch (err) {
            stats.invalidos += 1;
            console.error(`[CSV] Linha ${stats.lidos} inválida: ${err.message}`);
          }
        })
        .then(() => stream.resume())
        .catch((err) => {
          stream.destroy(err);
          reject(err);
        });
    });

    stream.on('end', async () => {
      try {
        await flushBatch(batch, stats);
        resolve(stats);
      } catch (err) {
        reject(err);
      }
    });

    stream.on('error', reject);
  });
}

async function main() {
  try {
    const stats = await importCsv(csvPath);
    console.log('Importação CSV concluída.');
    console.table(stats);
  } catch (err) {
    console.error('Falha na importação CSV.', err.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

if (require.main === module) {
  main();
}

module.exports = importCsv;
