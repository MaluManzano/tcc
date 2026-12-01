const express = require('express');
const router = express.Router();
const CarrinhoController = require('../controllers/CarrinhoController');

// Rotas fixas primeiro, para não conflitarem com parâmetros
router.get('/usuario/:id_usuario', CarrinhoController.obterPorUsuario);
router.delete('/usuario/:id_usuario/limpar', CarrinhoController.limpar);

router.post('/itens', CarrinhoController.adicionarItem);
router.put('/itens/:id_item_carrinho', CarrinhoController.atualizarItem);
router.delete('/itens/:id_item_carrinho', CarrinhoController.removerItem);

module.exports = router;
