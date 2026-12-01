const db = require('../config/database');

const ItemCarrinho = {
  async listarPorCarrinho(id_carrinho, conn = db) {
    const [rows] = await conn.query(
      `SELECT ic.*, p.nome, p.preco, p.estoque
         FROM itens_carrinho ic
         JOIN produtos p ON p.id_produto = ic.id_produto
        WHERE ic.id_carrinho = ?`,
      [id_carrinho]
    );
    return rows;
  },

  // Se o produto já está no carrinho, soma a quantidade
  async adicionar(id_carrinho, id_produto, quantidade = 1) {
    const [existente] = await db.query(
      'SELECT id_item_carrinho FROM itens_carrinho WHERE id_carrinho = ? AND id_produto = ?',
      [id_carrinho, id_produto]
    );
    if (existente.length) {
      await db.query(
        'UPDATE itens_carrinho SET quantidade = quantidade + ? WHERE id_item_carrinho = ?',
        [quantidade, existente[0].id_item_carrinho]
      );
      return existente[0].id_item_carrinho;
    }
    const [result] = await db.query(
      'INSERT INTO itens_carrinho (id_carrinho, id_produto, quantidade) VALUES (?, ?, ?)',
      [id_carrinho, id_produto, quantidade]
    );
    return result.insertId;
  },

  async atualizarQuantidade(id_item_carrinho, quantidade) {
    const [result] = await db.query(
      'UPDATE itens_carrinho SET quantidade = ? WHERE id_item_carrinho = ?',
      [quantidade, id_item_carrinho]
    );
    return result.affectedRows > 0;
  },

  async remover(id_item_carrinho) {
    const [result] = await db.query(
      'DELETE FROM itens_carrinho WHERE id_item_carrinho = ?',
      [id_item_carrinho]
    );
    return result.affectedRows > 0;
  },

  async limpar(id_carrinho, conn = db) {
    await conn.query('DELETE FROM itens_carrinho WHERE id_carrinho = ?', [id_carrinho]);
  },
};

module.exports = ItemCarrinho;
