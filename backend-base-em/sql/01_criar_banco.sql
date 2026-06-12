-- Execute conectado ao banco administrativo postgres.
-- Exemplo: psql -U postgres -d postgres -f sql/01_criar_banco.sql

SELECT 'CREATE DATABASE db_em'
WHERE NOT EXISTS (
  SELECT FROM pg_database WHERE datname = 'db_em'
)\gexec
