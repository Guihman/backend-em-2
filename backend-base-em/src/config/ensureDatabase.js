const { Client } = require('pg');
require('dotenv').config();

const sequelize = require('./database');

function getDatabaseName() {
  return process.env.DB_NAME || 'db_em';
}

function getAdminDatabaseName() {
  return process.env.DB_ADMIN_DATABASE || 'postgres';
}

function validateDatabaseName(databaseName) {
  const isSafe = /^[A-Za-z0-9_]+$/.test(databaseName);
  if (!isSafe) {
    throw new Error('DB_NAME deve conter apenas letras, números e underline.');
  }
}

function quoteIdentifier(identifier) {
  return `"${identifier.replace(/"/g, '""')}"`;
}

function createAdminClient() {
  return new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: getAdminDatabaseName()
  });
}

async function ensureDatabase() {
  const databaseName = getDatabaseName();
  validateDatabaseName(databaseName);

  const adminClient = createAdminClient();
  let created = false;

  await adminClient.connect();

  try {
    const result = await adminClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1 LIMIT 1',
      [databaseName]
    );

    if (result.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE ${quoteIdentifier(databaseName)}`);
      created = true;
    }
  } finally {
    await adminClient.end();
  }

  require('../models');
  await sequelize.authenticate();
  await sequelize.sync();

  return {
    database: databaseName,
    created
  };
}

module.exports = ensureDatabase;
