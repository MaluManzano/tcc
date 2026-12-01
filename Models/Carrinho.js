const db = require('../config/database');

const Carrinho = {
  async buscarPorId(id_carrinho) {
    const [rows] = await db.query('SELECT * FROM carrinhos WHERE id_carrinho = ?', [id_carrinho]);
    return rows[0] || null;
  },

  async buscarPorUsuario(id_usuario) {
    const [rows] = await db.query('SELECT * FROM carrinhos WHERE id_usuario = ?', [id_usuario]);
    return rows[0] || null;
  },

  async criar(id_usuario) {
    const [result] = await db.query('INSERT INTO carrinhos (id_usuario) VALUES (?)', [id_usuario]);
    return result.insertId;
  },

  // Cada usuário usa um único carrinho: se não existir, cria.
  async buscarOuCriar(id_usuario) {
    const existente = await Carrinho.buscarPorUsuario(id_usuario);
    if (existente) return existente;
    const id_carrinho = await Carrinho.criar(id_usuario);
    return { id_carrinho, id_usuario };
  },

  // Carrinho + itens + total
  async obterComItens(id_usuario) {
    const carrinho = await Carrinho.buscarOuCriar(id_usuario);
    const [itens] = await db.query(
      `SELECT ic.id_item_carrinho, ic.id_produto, p.nome, p.preco, ic.quantidade,
              (p.preco * ic.quantidade) AS subtotal
         FROM itens_carrinho ic
         JOIN produtos p ON p.id_produto = ic.id_produto
        WHERE ic.id_carrinho = ?`,
      [carrinho.id_carrinho]
    );
    const total = itens.reduce((soma, i) => soma + Number(i.subtotal), 0);
    return { ...carrinho, itens, total };
  },

  async deletar(id_carrinho) {
    await db.query('DELETE FROM itens_carrinho WHERE id_carrinho = ?', [id_carrinho]);
    const [result] = await db.query('DELETE FROM carrinhos WHERE id_carrinho = ?', [id_carrinho]);
    return result.affectedRows > 0;
  },
};

module.exports = Carrinho;
