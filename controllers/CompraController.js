const Compra = require('../Models/Compra');

// Ajuste essa lista se o seu front usar outros status
const STATUS_VALIDOS = ['Pendente', 'Pago', 'Enviado', 'Entregue', 'Cancelado'];

const CompraController = {
  // POST /compras/finalizar   body: { id_usuario }
  async finalizar(req, res) {
    const { id_usuario } = req.body;
    if (!id_usuario) return res.status(400).json({ erro: 'Informe o id_usuario.' });

    try {
      const id_compra = await Compra.criarAPartirDoCarrinho(id_usuario);
      res.status(201).json(await Compra.buscarPorId(id_compra));
    } catch (erro) {
      // Erros de regra (carrinho vazio, sem estoque) não têm "code" do MySQL
      if (!erro.code) return res.status(400).json({ erro: erro.message });
      throw erro;
    }
  },

  async listar(req, res) {
    res.json(await Compra.listar());
  },

  async listarPorUsuario(req, res) {
    res.json(await Compra.listarPorUsuario(req.params.id_usuario));
  },

  async buscarPorId(req, res) {
    const compra = await Compra.buscarPorId(req.params.id);
    if (!compra) return res.status(404).json({ erro: 'Compra não encontrada.' });
    res.json(compra);
  },

  // PATCH /compras/:id/status   body: { status }
  async atualizarStatus(req, res) {
    const { status } = req.body;
    if (!STATUS_VALIDOS.includes(status)) {
      return res.status(400).json({ erro: `Status inválido. Use: ${STATUS_VALIDOS.join(', ')}.` });
    }
    const ok = await Compra.atualizarStatus(req.params.id, status);
    if (!ok) return res.status(404).json({ erro: 'Compra não encontrada.' });
    res.json({ mensagem: 'Status atualizado.' });
  },
};

module.exports = CompraController;
