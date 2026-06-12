const leituraService = require('../services/leituraService');
const asyncHandler = require('../utils/asyncHandler');

const listar = asyncHandler(async (req, res) => {
  const result = await leituraService.list(req.query);

  res.status(200).json({
    sucesso: true,
    dados: result.dados,
    paginacao: result.paginacao,
    filtros: result.filtros
  });
});

const buscarPorId = asyncHandler(async (req, res) => {
  const leitura = await leituraService.findById(req.params.id);

  res.status(200).json({
    sucesso: true,
    dados: leitura
  });
});

const criar = asyncHandler(async (req, res) => {
  const leitura = await leituraService.create(req.body);

  res.status(201).json({
    sucesso: true,
    mensagem: 'Leitura criada com sucesso.',
    dados: leitura
  });
});

const atualizar = asyncHandler(async (req, res) => {
  const leitura = await leituraService.update(req.params.id, req.body);

  res.status(200).json({
    sucesso: true,
    mensagem: 'Leitura atualizada com sucesso.',
    dados: leitura
  });
});

const removerPorId = asyncHandler(async (req, res) => {
  const result = await leituraService.deleteById(req.params.id);

  res.status(200).json({
    sucesso: true,
    mensagem: 'Leitura removida com sucesso.',
    dados: result
  });
});

const removerTodas = asyncHandler(async (req, res) => {
  const totalRemovido = await leituraService.deleteAll();

  res.status(200).json({
    sucesso: true,
    mensagem: 'Todas as leituras foram removidas e a identidade foi reiniciada.',
    dados: {
      total_removido: totalRemovido
    }
  });
});

module.exports = {
  listar,
  buscarPorId,
  criar,
  atualizar,
  removerPorId,
  removerTodas
};
