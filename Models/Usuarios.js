const db = require('../config/database');

const Usuarios = {
  async listar() {
    const [rows] = await db.query(
      'SELECT id_usuario, nome, email, verificado FROM usuarios'
    );
    return rows;
  },

  async buscarPorId(id_usuario) {
    const [rows] = await db.query(
      'SELECT id_usuario, nome, email, verificado FROM usuarios WHERE id_usuario = ?',
      [id_usuario]
    );
    return rows[0] || null;
  },

  // Retorna também o senha_hash (usar só no login)
  async buscarPorEmail(email) {
    const [rows] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
    return rows[0] || null;
  },

  async criar({ nome, email, senha_hash }) {
    const [result] = await db.query(
      'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
      [nome, email, senha_hash]
    );
    return result.insertId;
  },

  async atualizar(id_usuario, { nome, email }) {
    const [result] = await db.query(
      'UPDATE usuarios SET nome = ?, email = ? WHERE id_usuario = ?',
      [nome, email, id_usuario]
    );
    return result.affectedRows > 0;
  },

  async atualizarSenha(id_usuario, senha_hash) {
    const [result] = await db.query(
      'UPDATE usuarios SET senha_hash = ? WHERE id_usuario = ?',
      [senha_hash, id_usuario]
    );
    return result.affectedRows > 0;
  },

  async marcarVerificado(id_usuario) {
    const [result] = await db.query(
      'UPDATE usuarios SET verificado = 1 WHERE id_usuario = ?',
      [id_usuario]
    );
    return result.affectedRows > 0;
  },

  async deletar(id_usuario) {
    const [result] = await db.query('DELETE FROM usuarios WHERE id_usuario = ?', [id_usuario]);
    return result.affectedRows > 0;
  },
};

module.exports = Usuarios;
