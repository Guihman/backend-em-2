const ApiError = require('../utils/ApiError');
const LeituraRequestDTO = require('../dtos/LeituraRequestDTO');
const LeituraResponseDTO = require('../dtos/LeituraResponseDTO');
const leituraRepository = require('../repositories/leituraRepository');

function parsePositiveInteger(value, fieldName) {
  const raw = String(value);

  if (!/^[1-9][0-9]*$/.test(raw)) {
    throw ApiError.badRequest(`${fieldName} deve ser um número inteiro positivo.`);
  }

  return Number(raw);
}

function parseId(id) {
  return parsePositiveInteger(id, 'id');
}

function parsePagination(query) {
  const page = query.page === undefined ? 1 : parsePositiveInteger(query.page, 'page');
  const limitInput = query.limit === undefined ? 20 : parsePositiveInteger(query.limit, 'limit');
  const limit = Math.min(limitInput, 1000);
  const offset = (page - 1) * limit;

  return {
    page,
    limit,
    offset
  };
}

function parseDateFilter(value, fieldName) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return null;
  }

  const date = new Date(String(value).trim());

  if (Number.isNaN(date.getTime())) {
    throw ApiError.badRequest(`${fieldName} deve ser uma data válida.`);
  }

  return date;
}

function parseFilters(query) {
  const filters = {};

  if (query.station_id !== undefined && String(query.station_id).trim() !== '') {
    filters.station_id = String(query.station_id).trim();
  }

  const dataInicio = parseDateFilter(query.data_inicio, 'data_inicio');
  const dataFim = parseDateFilter(query.data_fim, 'data_fim');

  if (dataInicio && dataFim && dataInicio.getTime() > dataFim.getTime()) {
    throw ApiError.badRequest('data_inicio deve ser menor ou igual a data_fim.');
  }

  if (dataInicio) {
    filters.data_inicio = dataInicio;
  }

  if (dataFim) {
    filters.data_fim = dataFim;
  }

  return filters;
}

async function list(query) {
  const pagination = parsePagination(query);
  const filters = parseFilters(query);
  const result = await leituraRepository.findAll(filters, pagination);
  const totalPages = Math.ceil(result.count / pagination.limit) || 1;

  return {
    dados: LeituraResponseDTO.collection(result.rows),
    paginacao: {
      total: result.count,
      page: pagination.page,
      limit: pagination.limit,
      total_pages: totalPages
    },
    filtros: {
      station_id: filters.station_id || null,
      data_inicio: filters.data_inicio ? filters.data_inicio.toISOString() : null,
      data_fim: filters.data_fim ? filters.data_fim.toISOString() : null
    }
  };
}

async function findById(id) {
  const parsedId = parseId(id);
  const leitura = await leituraRepository.findById(parsedId);

  if (!leitura) {
    throw ApiError.notFound('Leitura não encontrada.');
  }

  return LeituraResponseDTO.fromModel(leitura);
}

async function create(payload) {
  const dto = new LeituraRequestDTO(payload);
  const leitura = await leituraRepository.create(dto.toPersistence());

  return LeituraResponseDTO.fromModel(leitura);
}

async function update(id, payload) {
  const parsedId = parseId(id);
  const dto = new LeituraRequestDTO(payload);
  const leitura = await leituraRepository.update(parsedId, dto.toPersistence());

  if (!leitura) {
    throw ApiError.notFound('Leitura não encontrada.');
  }

  return LeituraResponseDTO.fromModel(leitura);
}

async function deleteById(id) {
  const parsedId = parseId(id);
  const deleted = await leituraRepository.deleteById(parsedId);

  if (deleted === 0) {
    throw ApiError.notFound('Leitura não encontrada.');
  }

  return {
    id: parsedId,
    removida: true
  };
}

async function deleteAll() {
  return leituraRepository.deleteAll();
}

async function bulkCreateFromDTOs(dtos) {
  const rows = dtos.map((dto) => dto.toPersistence());
  const created = await leituraRepository.bulkCreate(rows);

  return LeituraResponseDTO.collection(created);
}

async function bulkCreate(payloads) {
  const dtos = payloads.map((payload) => new LeituraRequestDTO(payload));
  return bulkCreateFromDTOs(dtos);
}

module.exports = {
  list,
  findById,
  create,
  update,
  deleteById,
  deleteAll,
  bulkCreate,
  bulkCreateFromDTOs
};
