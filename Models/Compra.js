const db = require('../config/database');
const Carrinho = require('./Carrinho');
const ItemCarrinho = require('./ItemCarrinho');
const ItemCompra = require('./itemCompra');
const Produto = require('./Produto');

const Compra = {
  async listar() {
    const [rows] = await db.query('SELECT * FROM compras ORDER BY data_compra DESC');
    return rows;
  },

  async listarPorUsuario(id_usuario) {
    const [rows] = await db.query(
      'SELECT * FROM compras WHERE id_usuario = ? ORDER BY data_compra DESC',
      [id_usuario]
    );
    return rows;
  },

  async buscarPorId(id_compra) {
    const [rows] = await db.query('SELECT * FROM compras WHERE id_compra = ?', [id_compra]);
    if (!rows[0]) return null;
    const itens = await ItemCompra.listarPorCompra(id_compra);
    return { ...rows[0], itens };
  },

  async atualizarStatus(id_compra, status) {
    const [result] = await db.query(
      'UPDATE compras SET status = ? WHERE id_compra = ?',
      [status, id_compra]
    );
    return result.affectedRows > 0;
  },

  /**
   * Finaliza a compra a partir do carrinho do usuário, tudo em uma transação:
   * cria a compra, copia os itens, baixa o estoque e esvazia o carrinho.
   * Se qualquer passo falhar, nada é gravado.
   */
  async criarAPartirDoCarrinho(id_usuario) {
    const carrinho = await Carrinho.buscarPorUsuario(id_usuario);
    if (!carrinho) throw new Error('Carrinho não encontrado.');

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      const itens = await ItemCarrinho.listarPorCarrinho(carrinho.id_carrinho, conn);
      if (!itens.length) throw new Error('Carrinho vazio.');

      const valor_total = itens.reduce((s, i) => s + Number(i.preco) * i.quantidade, 0);

      const [res] = await conn.query(
        'INSERT INTO compras (id_usuario, valor_total) VALUES (?, ?)',
        [id_usuario, valor_total]
      );
      const id_compra = res.insertId;

      for (const item of itens) {
        const ok = await Produto.baixarEstoque(item.id_produto, item.quantidade, conn);
        if (!ok) throw new Error(`Estoque insuficiente para "${item.nome}".`);

        await ItemCompra.criar(
          {
            id_compra,
            id_produto: item.id_produto,
            quantidade: item.quantidade,
            preco_unitario: item.preco,
          },
          conn
        );
      }

      await ItemCarrinho.limpar(carrinho.id_carrinho, conn);
      await conn.commit();
      return id_compra;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },
};

module.exports = Compra;
