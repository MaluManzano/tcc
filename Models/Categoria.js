const db = require('../config/database');

const Categoria = {
  async listar() {
    const [rows] = await db.query('SELECT * FROM categorias ORDER BY nome');
    return rows;
  },

  async buscarPorId(id_categoria) {
    const [rows] = await db.query('SELECT * FROM categorias WHERE id_categoria = ?', [id_categoria]);
    return rows[0] || null;
  },

  async criar({ nome, descricao = null }) {
    const [result] = await db.query(
      'INSERT INTO categorias (nome, descricao) VALUES (?, ?)',
      [nome, descricao]
    );
    return result.insertId;
  },

  async atualizar(id_categoria, { nome, descricao = null }) {
    const [result] = await db.query(
      'UPDATE categorias SET nome = ?, descricao = ? WHERE id_categoria = ?',
      [nome, descricao, id_categoria]
    );
    return result.affectedRows > 0;
  },

  async deletar(id_categoria) {
    const [result] = await db.query('DELETE FROM categorias WHERE id_categoria = ?', [id_categoria]);
    return result.affectedRows > 0;
  },
};

module.exports = Categoria;
