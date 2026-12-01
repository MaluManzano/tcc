const express = require('express');
const router = express.Router();
const CompraController = require('../controllers/CompraController');

router.post('/finalizar', CompraController.finalizar);

router.get('/', CompraController.listar);
router.get('/usuario/:id_usuario', CompraController.listarPorUsuario);
router.get('/:id', CompraController.buscarPorId);
router.patch('/:id/status', CompraController.atualizarStatus);

module.exports = router;
