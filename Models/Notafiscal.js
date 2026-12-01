const db = require('../config/database');

const Notafiscal = {
  async listar() {
    const [rows] = await db.query('SELECT * FROM notas_fiscais ORDER BY data_emissao DESC');
    return rows;
  },

  async buscarPorId(id_nota_fiscal) {
    const [rows] = await db.query(
      'SELECT * FROM notas_fiscais WHERE id_nota_fiscal = ?',
      [id_nota_fiscal]
    );
    return rows[0] || null;
  },

  async buscarPorCompra(id_compra) {
    const [rows] = await db.query('SELECT * FROM notas_fiscais WHERE id_compra = ?', [id_compra]);
    return rows[0] || null;
  },

  // Uma compra só pode ter uma nota (id_compra é UNIQUE no banco)
  async gerar(id_compra) {
    const numero = `NF-${Date.now()}-${id_compra}`;
    const [result] = await db.query(
      'INSERT INTO notas_fiscais (id_compra, numero) VALUES (?, ?)',
      [id_compra, numero]
    );
    return { id_nota_fiscal: result.insertId, id_compra, numero };
  },
};

module.exports = Notafiscal;
