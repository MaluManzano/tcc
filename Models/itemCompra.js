const db = require('../config/database');

const ItemCompra = {
  async criar({ id_compra, id_produto, quantidade, preco_unitario }, conn = db) {
    const [result] = await conn.query(
      `INSERT INTO itens_compra (id_compra, id_produto, quantidade, preco_unitario)
       VALUES (?, ?, ?, ?)`,
      [id_compra, id_produto, quantidade, preco_unitario]
    );
    return result.insertId;
  },

  async listarPorCompra(id_compra) {
    const [rows] = await db.query(
      `SELECT ico.*, p.nome, (ico.preco_unitario * ico.quantidade) AS subtotal
         FROM itens_compra ico
         JOIN produtos p ON p.id_produto = ico.id_produto
        WHERE ico.id_compra = ?`,
      [id_compra]
    );
    return rows;
  },
};

module.exports = ItemCompra;
