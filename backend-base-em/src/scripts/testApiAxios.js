require('dotenv').config();

const axios = require('axios');

const port = Number(process.env.PORT || 3000);
const baseURL = process.env.API_BASE_URL || `http://localhost:${port}/api`;

function printStep(title, data) {
  console.log(`\n${title}`);
  console.log(JSON.stringify(data, null, 2));
}

async function main() {
  const client = axios.create({
    baseURL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json'
    }
  });

  try {
    const health = await client.get('/health');
    printStep('GET /api/health', health.data);

    const list = await client.get('/leituras', {
      params: {
        page: 1,
        limit: 5
      }
    });
    printStep('GET /api/leituras', list.data);

    const payload = {
      station_id: 'EM-ARACATUBA-01',
      timestamp: new Date().toISOString(),
      temperature_c: '25,5',
      humidity_pct: '62.4'
    };

    const created = await client.post('/leituras', payload);
    printStep('POST /api/leituras', created.data);

    const id = created.data.dados.id;
    const found = await client.get(`/leituras/${id}`);
    printStep('GET /api/leituras/:id', found.data);

    console.log('\nTeste Axios concluído com sucesso.');
  } catch (err) {
    if (err.response) {
      console.error('Falha no teste Axios.');
      console.error('Status:', err.response.status);
      console.error('Resposta:', JSON.stringify(err.response.data, null, 2));
    } else {
      console.error('Falha no teste Axios.', err.message);
    }
    process.exitCode = 1;
  }
}

main();
