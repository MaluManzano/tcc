const Carrinho = require('../Models/Carrinho');
const ItemCarrinho = require('../Models/ItemCarrinho');
const Produto = require('../Models/Produto');

const CarrinhoController = {
  // GET /carrinho/usuario/:id_usuario
  async obterPorUsuario(req, res) {
    res.json(await Carrinho.obterComItens(req.params.id_usuario));
  },

  // POST /carrinho/itens   body: { id_usuario, id_produto, quantidade }
  async adicionarItem(req, res) {
    const { id_usuario, id_produto } = req.body;
    const quantidade = Number(req.body.quantidade ?? 1);

    if (!id_usuario || !id_produto || !Number.isInteger(quantidade) || quantidade < 1) {
      return res.status(400).json({ erro: 'Informe id_usuario, id_produto e uma quantidade válida.' });
    }

    const produto = await Produto.buscarPorId(id_produto);
    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado.' });
    if (produto.estoque < quantidade) {
      return res.status(400).json({ erro: 'Estoque insuficiente.' });
    }

    try {
      const carrinho = await Carrinho.buscarOuCriar(id_usuario);
      await ItemCarrinho.adicionar(carrinho.id_carrinho, id_produto, quantidade);
    } catch (erro) {
      if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(404).json({ erro: 'Usuário não encontrado.' });
      }
      throw erro;
    }

    res.status(201).json(await Carrinho.obterComItens(id_usuario));
  },

  // PUT /carrinho/itens/:id_item_carrinho   body: { quantidade }
  async atualizarItem(req, res) {
    const quantidade = Number(req.body.quantidade);
    if (!Number.isInteger(quantidade) || quantidade < 1) {
      return res.status(400).json({ erro: 'Quantidade inválida.' });
    }
    const ok = await ItemCarrinho.atualizarQuantidade(req.params.id_item_carrinho, quantidade);
    if (!ok) return res.status(404).json({ erro: 'Item não encontrado.' });
    res.json({ mensagem: 'Quantidade atualizada.' });
  },

  // DELETE /carrinho/itens/:id_item_carrinho
  async removerItem(req, res) {
    const ok = await ItemCarrinho.remover(req.params.id_item_carrinho);
    if (!ok) return res.status(404).json({ erro: 'Item não encontrado.' });
    res.json({ mensagem: 'Item removido.' });
  },

  // DELETE /carrinho/usuario/:id_usuario/limpar
  async limpar(req, res) {
    const carrinho = await Carrinho.buscarPorUsuario(req.params.id_usuario);
    if (!carrinho) return res.status(404).json({ erro: 'Carrinho não encontrado.' });
    await ItemCarrinho.limpar(carrinho.id_carrinho);
    res.json({ mensagem: 'Carrinho esvaziado.' });
  },
};

module.exports = CarrinhoController;
