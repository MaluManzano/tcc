const Produto = require('../Models/Produto');

function validar({ nome, preco, id_categoria }) {
  if (!nome || preco === undefined || !id_categoria) {
    return 'Informe nome, preco e id_categoria.';
  }
  if (Number(preco) < 0) return 'O preço não pode ser negativo.';
  return null;
}

const ProdutoController = {
  // GET /produtos  ou  GET /produtos?categoria=2
  async listar(req, res) {
    const { categoria } = req.query;
    const produtos = categoria
      ? await Produto.listarPorCategoria(categoria)
      : await Produto.listar();
    res.json(produtos);
  },

  async buscarPorId(req, res) {
    const produto = await Produto.buscarPorId(req.params.id);
    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado.' });
    res.json(produto);
  },

  async criar(req, res) {
    const erroValidacao = validar(req.body);
    if (erroValidacao) return res.status(400).json({ erro: erroValidacao });
    try {
      const id_produto = await Produto.criar(req.body);
      res.status(201).json({ id_produto, ...req.body });
    } catch (erro) {
      if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json({ erro: 'Categoria inexistente.' });
      }
      throw erro;
    }
  },

  async atualizar(req, res) {
    const erroValidacao = validar(req.body);
    if (erroValidacao) return res.status(400).json({ erro: erroValidacao });
    try {
      const ok = await Produto.atualizar(req.params.id, {
        ...req.body,
        estoque: req.body.estoque ?? 0,
      });
      if (!ok) return res.status(404).json({ erro: 'Produto não encontrado.' });
      res.json({ mensagem: 'Produto atualizado.' });
    } catch (erro) {
      if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json({ erro: 'Categoria inexistente.' });
      }
      throw erro;
    }
  },

  async deletar(req, res) {
    try {
      const ok = await Produto.deletar(req.params.id);
      if (!ok) return res.status(404).json({ erro: 'Produto não encontrado.' });
      res.json({ mensagem: 'Produto removido.' });
    } catch (erro) {
      if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({ erro: 'Produto está em carrinhos ou compras e não pode ser removido.' });
      }
      throw erro;
    }
  },
};

module.exports = ProdutoController;
