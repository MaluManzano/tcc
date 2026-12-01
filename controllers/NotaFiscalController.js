const Notafiscal = require('../Models/Notafiscal');
const Compra = require('../Models/Compra');

const NotaFiscalController = {
  async listar(req, res) {
    res.json(await Notafiscal.listar());
  },

  async buscarPorId(req, res) {
    const nota = await Notafiscal.buscarPorId(req.params.id);
    if (!nota) return res.status(404).json({ erro: 'Nota fiscal não encontrada.' });
    res.json(nota);
  },

  // GET /notas-fiscais/compra/:id_compra
  async buscarPorCompra(req, res) {
    const nota = await Notafiscal.buscarPorCompra(req.params.id_compra);
    if (!nota) return res.status(404).json({ erro: 'Essa compra ainda não tem nota fiscal.' });
    res.json(nota);
  },

  // POST /notas-fiscais/compra/:id_compra
  async gerar(req, res) {
    const { id_compra } = req.params;

    const compra = await Compra.buscarPorId(id_compra);
    if (!compra) return res.status(404).json({ erro: 'Compra não encontrada.' });

    if (await Notafiscal.buscarPorCompra(id_compra)) {
      return res.status(409).json({ erro: 'Essa compra já possui nota fiscal.' });
    }

    const nota = await Notafiscal.gerar(id_compra);
    res.status(201).json(nota);
  },
};

module.exports = NotaFiscalController;
