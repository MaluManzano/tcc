const Categoria = require('../Models/Categoria');

const CategoriaController = {
  async listar(req, res) {
    res.json(await Categoria.listar());
  },

  async buscarPorId(req, res) {
    const categoria = await Categoria.buscarPorId(req.params.id);
    if (!categoria) return res.status(404).json({ erro: 'Categoria não encontrada.' });
    res.json(categoria);
  },

  async criar(req, res) {
    const { nome, descricao } = req.body;
    if (!nome) return res.status(400).json({ erro: 'Informe o nome da categoria.' });
    try {
      const id_categoria = await Categoria.criar({ nome, descricao });
      res.status(201).json({ id_categoria, nome, descricao });
    } catch (erro) {
      if (erro.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ erro: 'Já existe uma categoria com esse nome.' });
      }
      throw erro;
    }
  },

  async atualizar(req, res) {
    const { nome, descricao } = req.body;
    if (!nome) return res.status(400).json({ erro: 'Informe o nome da categoria.' });
    try {
      const ok = await Categoria.atualizar(req.params.id, { nome, descricao });
      if (!ok) return res.status(404).json({ erro: 'Categoria não encontrada.' });
      res.json({ mensagem: 'Categoria atualizada.' });
    } catch (erro) {
      if (erro.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ erro: 'Já existe uma categoria com esse nome.' });
      }
      throw erro;
    }
  },

  async deletar(req, res) {
    try {
      const ok = await Categoria.deletar(req.params.id);
      if (!ok) return res.status(404).json({ erro: 'Categoria não encontrada.' });
      res.json({ mensagem: 'Categoria removida.' });
    } catch (erro) {
      if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({ erro: 'Existem produtos nessa categoria.' });
      }
      throw erro;
    }
  },
};

module.exports = CategoriaController;
