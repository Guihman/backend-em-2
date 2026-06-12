const { Op } = require('sequelize');
const { Leitura } = require('../models');

function buildWhere(filters) {
  const where = {};

  if (filters.station_id) {
    where.station_id = filters.station_id;
  }

  if (filters.data_inicio && filters.data_fim) {
    where.timestamp = {
      [Op.between]: [filters.data_inicio, filters.data_fim]
    };
  } else if (filters.data_inicio) {
    where.timestamp = {
      [Op.gte]: filters.data_inicio
    };
  } else if (filters.data_fim) {
    where.timestamp = {
      [Op.lte]: filters.data_fim
    };
  }

  return where;
}

async function findAll(filters, pagination) {
  const where = buildWhere(filters);

  return Leitura.findAndCountAll({
    where,
    limit: pagination.limit,
    offset: pagination.offset,
    order: [
      ['timestamp', 'DESC'],
      ['id', 'DESC']
    ]
  });
}

async function findById(id) {
  return Leitura.findByPk(id);
}

async function create(data) {
  return Leitura.create(data);
}

async function update(id, data) {
  const leitura = await findById(id);

  if (!leitura) {
    return null;
  }

  return leitura.update(data);
}

async function deleteById(id) {
  return Leitura.destroy({
    where: { id }
  });
}

async function deleteAll() {
  const count = await Leitura.count();

  await Leitura.destroy({
    truncate: true,
    restartIdentity: true,
    cascade: true
  });

  return count;
}

async function bulkCreate(rows) {
  return Leitura.bulkCreate(rows, {
    validate: true,
    returning: true
  });
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  deleteById,
  deleteAll,
  bulkCreate
};
