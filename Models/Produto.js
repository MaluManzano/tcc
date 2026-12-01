const db = require('../config/database');

const Produto = {
  async listar() {
    const [rows] = await db.query(
      `SELECT p.*, c.nome AS categoria
         FROM produtos p
         JOIN categorias c ON c.id_categoria = p.id_categoria
        ORDER BY p.nome`
    );
    return rows;
  },

  async listarPorCategoria(id_categoria) {
    const [rows] = await db.query(
      'SELECT * FROM produtos WHERE id_categoria = ? ORDER BY nome',
      [id_categoria]
    );
    return rows;
  },

  async buscarPorId(id_produto) {
    const [rows] = await db.query(
      `SELECT p.*, c.nome AS categoria
         FROM produtos p
         JOIN categorias c ON c.id_categoria = p.id_categoria
        WHERE p.id_produto = ?`,
      [id_produto]
    );
    return rows[0] || null;
  },

  async criar({ nome, descricao = null, preco, estoque = 0, id_categoria }) {
    const [result] = await db.query(
      `INSERT INTO produtos (nome, descricao, preco, estoque, id_categoria)
       VALUES (?, ?, ?, ?, ?)`,
      [nome, descricao, preco, estoque, id_categoria]
    );
    return result.insertId;
  },

  async atualizar(id_produto, { nome, descricao = null, preco, estoque, id_categoria }) {
    const [result] = await db.query(
      `UPDATE produtos
          SET nome = ?, descricao = ?, preco = ?, estoque = ?, id_categoria = ?
        WHERE id_produto = ?`,
      [nome, descricao, preco, estoque, id_categoria, id_produto]
    );
    return result.affectedRows > 0;
  },

  // conn opcional: permite usar dentro de uma transação
  async baixarEstoque(id_produto, quantidade, conn = db) {
    const [result] = await conn.query(
      'UPDATE produtos SET estoque = estoque - ? WHERE id_produto = ? AND estoque >= ?',
      [quantidade, id_produto, quantidade]
    );
    return result.affectedRows > 0;
  },

  async deletar(id_produto) {
    const [result] = await db.query('DELETE FROM produtos WHERE id_produto = ?', [id_produto]);
    return result.affectedRows > 0;
  },
};

module.exports = Produto;
