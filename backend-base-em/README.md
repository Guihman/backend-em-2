# backend-base-em

API RESTful em Node.js, Express, PostgreSQL e Sequelize para cadastro, consulta, importação e análise de leituras ambientais de temperatura e umidade.

O projeto usa arquitetura N-Camadas e foi organizado para estudo de back-end, integração com banco relacional, importação CSV e consumo da API com Axios.

## Tecnologias

- Node.js
- Express
- PostgreSQL
- Sequelize ORM
- pg
- Axios
- dotenv
- cors
- csv-parser
- Nodemon em desenvolvimento

## Arquitetura

Fluxo de entrada:

```text
Cliente
↓
Routes
↓
Controller
↓
Service
↓
DTO
↓
Repository
↓
Model
↓
PostgreSQL
```

Fluxo de retorno:

```text
PostgreSQL
↑
Model
↑
Repository
↑
Service
↑
DTO
↑
Controller
↑
Cliente
```

## Estrutura principal

```text
backend-base-em/
├── data/em.csv
├── scripts/linux
├── scripts/windows
├── sql
├── src
│   ├── app.js
│   ├── server.js
│   ├── config
│   ├── controllers
│   ├── dtos
│   ├── middlewares
│   ├── models
│   ├── repositories
│   ├── routes
│   ├── scripts
│   ├── services
│   └── utils
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── requests.http
```

## Pré-requisitos

- Node.js 18 ou superior
- PostgreSQL instalado e em execução
- Usuário PostgreSQL com permissão para criar banco de dados

## Instalação

Clone ou copie o projeto, acesse a pasta e instale as dependências:

```bash
npm install
```

Crie o arquivo `.env` com base no exemplo:

```bash
cp .env.example .env
```

No Windows, crie uma cópia manual de `.env.example` com o nome `.env`.

## Configuração do PostgreSQL

A aplicação cria automaticamente o banco `db_em` ao iniciar, desde que o usuário informado no `.env` tenha permissão para criar bancos.

Variáveis principais:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=db_em
DB_USER=postgres
DB_PASSWORD=postgres
DB_ADMIN_DATABASE=postgres
```

O fluxo automático executa as etapas abaixo:

1. Conecta no banco administrativo `postgres`.
2. Verifica se o banco `db_em` existe.
3. Cria o banco `db_em` quando ele não existe.
4. Conecta ao banco `db_em` usando Sequelize.
5. Executa `sequelize.sync()` para garantir a tabela mapeada pelo model.

Também existem scripts SQL manuais na pasta `sql`.

## Tabela leituras

```sql
CREATE TABLE public.leituras (
    id serial4 NOT NULL,
    station_id varchar(255) NOT NULL,
    timestamp timestamptz NOT NULL,
    temperature_c float8 NOT NULL,
    humidity_pct float8 NOT NULL,
    CONSTRAINT leituras_pkey PRIMARY KEY (id)
);
```

## Executando a API

Produção didática:

```bash
npm start
```

Desenvolvimento com Nodemon:

```bash
npm run dev
```

Endereços principais:

```text
GET http://localhost:3000/
GET http://localhost:3000/api
GET http://localhost:3000/api/health
```

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| GET | `/` | Raiz da aplicação |
| GET | `/api` | Raiz da API |
| GET | `/api/health` | Verificação de saúde |
| GET | `/api/leituras` | Lista leituras com filtros e paginação |
| GET | `/api/leituras/:id` | Busca leitura por ID |
| POST | `/api/leituras` | Cria leitura |
| PUT | `/api/leituras/:id` | Atualiza leitura |
| DELETE | `/api/leituras/:id` | Remove leitura por ID |
| DELETE | `/api/leituras` | Remove todas as leituras e reinicia identidade |

## Filtros de listagem

`GET /api/leituras` aceita os parâmetros:

```text
?page=1
&limit=10
&station_id=EM-ARACATUBA-01
&data_inicio=2026-01-10T00:00:00Z
&data_fim=2026-01-12T23:59:59Z
```

A camada Repository usa operadores Sequelize:

- `Op.between` quando `data_inicio` e `data_fim` são enviados juntos.
- `Op.gte` quando apenas `data_inicio` é enviado.
- `Op.lte` quando apenas `data_fim` é enviado.

## Validações

Campos obrigatórios:

- `station_id`
- `timestamp`
- `temperature_c`
- `humidity_pct`

Regras adicionais:

- `humidity_pct` deve estar entre 0 e 100.
- `temperature_c` e `humidity_pct` aceitam vírgula ou ponto decimal.
- Exemplos aceitos: `25,5` e `25.5`.

As validações, transformações e normalizações acontecem no `LeituraRequestDTO`.

## Exemplo de criação

Requisição:

```http
POST /api/leituras
Content-Type: application/json

{
  "station_id": "EM-ARACATUBA-01",
  "timestamp": "2026-02-01T08:00:00Z",
  "temperature_c": "25,5",
  "humidity_pct": "62.4"
}
```

Resposta:

```json
{
  "sucesso": true,
  "mensagem": "Leitura criada com sucesso.",
  "dados": {
    "id": 1,
    "station_id": "EM-ARACATUBA-01",
    "timestamp": "2026-02-01T08:00:00.000Z",
    "temperature_c": 25.5,
    "humidity_pct": 62.4
  }
}
```

## Exemplo de listagem

Requisição:

```http
GET /api/leituras?page=1&limit=5&station_id=EM-ARACATUBA-01
```

Resposta:

```json
{
  "sucesso": true,
  "dados": [
    {
      "id": 1,
      "station_id": "EM-ARACATUBA-01",
      "timestamp": "2026-01-10T08:00:00.000Z",
      "temperature_c": 23,
      "humidity_pct": 48
    }
  ],
  "paginacao": {
    "total": 1,
    "page": 1,
    "limit": 5,
    "total_pages": 1
  },
  "filtros": {
    "station_id": "EM-ARACATUBA-01",
    "data_inicio": null,
    "data_fim": null
  }
}
```

## Importação CSV

O arquivo `data/em.csv` contém 50 registros com as estações:

- EM-ARACATUBA-01
- EM-ARACATUBA-02
- EM-BIRIGUI-01
- EM-MIRANDOPOLIS-01
- EM-PENAPOLIS-01

Importar o CSV padrão:

```bash
npm run import:csv
```

Importar outro arquivo CSV:

```bash
node src/scripts/importCsv.js caminho/do/arquivo.csv
```

Limpar a tabela e importar novamente:

```bash
npm run import:csv:clean
```

O importador usa `csv-parser`, valida cada linha com `LeituraRequestDTO`, envia lotes para `LeituraService` e persiste com `bulkCreate` no Repository.

## Reset da tabela

```bash
npm run reset:leituras
```

Esse comando remove todos os registros da tabela `leituras` e reinicia a identidade do campo `id`.

## Teste com Axios

Com a API rodando em outro terminal:

```bash
npm run test:api:axios
```

O script executa:

- `GET /api/health`
- `GET /api/leituras`
- `POST /api/leituras`
- `GET /api/leituras/:id`

## Scripts npm

| Script | Comando | Função |
|---|---|---|
| start | `node src/server.js` | Inicia a API |
| dev | `nodemon src/server.js` | Inicia a API com recarregamento automático |
| import:csv | `node src/scripts/importCsv.js` | Importa `data/em.csv` |
| import:csv:clean | `npm run reset:leituras && npm run import:csv` | Limpa e importa CSV |
| reset:leituras | `node src/scripts/resetLeituras.js` | Limpa tabela e reinicia identidade |
| test:api:axios | `node src/scripts/testApiAxios.js` | Testa a API com Axios |

## Scripts Windows

Arquivos disponíveis em `scripts/windows`:

- `install.bat`
- `start.bat`
- `dev.bat`
- `import_csv.bat`
- `import_csv_limpo.bat`
- `reset_leituras.bat`
- `test_api_axios.bat`

## Scripts Linux

Arquivos disponíveis em `scripts/linux`:

- `install.sh`
- `start.sh`
- `dev.sh`
- `import_csv.sh`
- `import_csv_limpo.sh`
- `reset_leituras.sh`
- `test_api_axios.sh`

Permissão de execução:

```bash
chmod +x scripts/linux/*.sh
```

## Power BI

Para usar os dados no Power BI:

1. Abra o Power BI Desktop.
2. Clique em Obter Dados.
3. Escolha PostgreSQL database.
4. Informe servidor `localhost` e banco `db_em`.
5. Selecione a tabela `public.leituras`.
6. Carregue os dados.

Consulta SQL sugerida:

```sql
SELECT
  id,
  station_id,
  timestamp,
  temperature_c,
  humidity_pct
FROM public.leituras
ORDER BY timestamp;
```

## Gráficos de temperatura

Sugestões para visualização:

- Gráfico de linhas com `timestamp` no eixo X e `temperature_c` no eixo Y.
- Legenda por `station_id`.
- Cartão com temperatura média.
- Cartão com temperatura máxima.
- Segmentação por estação e intervalo de datas.

Consulta para média de temperatura por estação:

```sql
SELECT
  station_id,
  AVG(temperature_c) AS temperatura_media
FROM public.leituras
GROUP BY station_id
ORDER BY station_id;
```

## Gráficos de umidade

Sugestões para visualização:

- Gráfico de linhas com `timestamp` no eixo X e `humidity_pct` no eixo Y.
- Legenda por `station_id`.
- Cartão com umidade média.
- Cartão com menor umidade registrada.
- Segmentação por estação e intervalo de datas.

Consulta para média de umidade por estação:

```sql
SELECT
  station_id,
  AVG(humidity_pct) AS umidade_media
FROM public.leituras
GROUP BY station_id
ORDER BY station_id;
```

## Tratamento de erros

A API usa `ApiError`, `notFoundHandler` e `errorHandler`.

Respostas previstas:

- `400` para validações e parâmetros inválidos.
- `404` para rotas ou registros inexistentes.
- `500` para falhas internas e banco de dados.

Exemplo de erro 400:

```json
{
  "sucesso": false,
  "erro": {
    "statusCode": 400,
    "mensagem": "humidity_pct deve estar entre 0 e 100."
  }
}
```

## Ordem recomendada para teste manual

```bash
npm install
cp .env.example .env
npm start
npm run import:csv
npm run test:api:axios
npm run reset:leituras
npm run import:csv
```

No Windows, use os arquivos `.bat` equivalentes dentro de `scripts/windows`.

## Observações didáticas

- O projeto usa CommonJS com `require` e `module.exports`.
- Não usa NestJS.
- Não usa Prisma.
- Não usa TypeScript.
- Não usa migrations.
- Não inclui frontend.
- A tabela é sincronizada automaticamente via Sequelize para facilitar o exercício.
