const express = require('express');
const leituraController = require('../controllers/leituraController');

const router = express.Router();

router.get('/', leituraController.listar);
router.get('/:id', leituraController.buscarPorId);
router.post('/', leituraController.criar);
router.put('/:id', leituraController.atualizar);
router.delete('/:id', leituraController.removerPorId);
router.delete('/', leituraController.removerTodas);

module.exports = router;
