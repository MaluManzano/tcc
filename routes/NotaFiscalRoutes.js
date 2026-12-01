const express = require('express');
const router = express.Router();
const NotaFiscalController = require('../controllers/NotaFiscalController');

router.get('/', NotaFiscalController.listar);
router.get('/compra/:id_compra', NotaFiscalController.buscarPorCompra);
router.post('/compra/:id_compra', NotaFiscalController.gerar);
router.get('/:id', NotaFiscalController.buscarPorId);

module.exports = router;
