const ApiError = require('../utils/ApiError');

class LeituraRequestDTO {
  constructor(data) {
    if (!data || typeof data !== 'object') {
      throw ApiError.badRequest('Corpo da requisição deve ser um objeto JSON.');
    }

    this.station_id = LeituraRequestDTO.normalizeStationId(data.station_id);
    this.timestamp = LeituraRequestDTO.normalizeTimestamp(data.timestamp);
    this.temperature_c = LeituraRequestDTO.normalizeNumber(data.temperature_c, 'temperature_c');
    this.humidity_pct = LeituraRequestDTO.normalizeNumber(data.humidity_pct, 'humidity_pct');

    this.validate();
  }

  static fromCsv(row) {
    return new LeituraRequestDTO({
      station_id: row.station_id || row.station || row.estacao || row.estacao_id,
      timestamp: row.timestamp || row.data_hora || row.data || row.datetime,
      temperature_c: row.temperature_c || row.temperatura_c || row.temperatura,
      humidity_pct: row.humidity_pct || row.umidade_pct || row.umidade
    });
  }

  static normalizeStationId(value) {
    if (value === undefined || value === null) {
      throw ApiError.badRequest('station_id é obrigatório.');
    }

    const normalized = String(value).trim();

    if (normalized.length === 0) {
      throw ApiError.badRequest('station_id é obrigatório.');
    }

    return normalized;
  }

  static normalizeTimestamp(value) {
    if (value === undefined || value === null || String(value).trim() === '') {
      throw ApiError.badRequest('timestamp é obrigatório.');
    }

    const date = value instanceof Date ? new Date(value.getTime()) : new Date(String(value).trim());

    if (Number.isNaN(date.getTime())) {
      throw ApiError.badRequest('timestamp deve ser uma data válida em formato ISO 8601 ou compatível.');
    }

    return date;
  }

  static normalizeNumber(value, fieldName) {
    if (value === undefined || value === null || String(value).trim() === '') {
      throw ApiError.badRequest(`${fieldName} é obrigatório.`);
    }

    if (typeof value === 'number') {
      if (!Number.isFinite(value)) {
        throw ApiError.badRequest(`${fieldName} deve ser um número finito.`);
      }
      return value;
    }

    const normalized = String(value).trim().replace(',', '.');
    const parsed = Number(normalized);

    if (!Number.isFinite(parsed)) {
      throw ApiError.badRequest(`${fieldName} deve ser numérico. Valores aceitos: 25,5 ou 25.5.`);
    }

    return parsed;
  }

  validate() {
    if (this.humidity_pct < 0 || this.humidity_pct > 100) {
      throw ApiError.badRequest('humidity_pct deve estar entre 0 e 100.');
    }
  }

  toPersistence() {
    return {
      station_id: this.station_id,
      timestamp: this.timestamp,
      temperature_c: this.temperature_c,
      humidity_pct: this.humidity_pct
    };
  }
}

module.exports = LeituraRequestDTO;
