const bcrypt = require('bcrypt');
const Usuarios = require('../Models/Usuarios');

const UsuarioController = {
  async cadastrar(req, res) {
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Informe nome, email e senha.' });
    }
    if (await Usuarios.buscarPorEmail(email)) {
      return res.status(409).json({ erro: 'Esse e-mail já está cadastrado.' });
    }
    const senha_hash = await bcrypt.hash(senha, 10);
    const id_usuario = await Usuarios.criar({ nome, email, senha_hash });
    res.status(201).json({ id_usuario, nome, email });
  },

  async login(req, res) {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ erro: 'Informe email e senha.' });
    }
    const usuario = await Usuarios.buscarPorEmail(email);
    const senhaOk = usuario && (await bcrypt.compare(senha, usuario.senha_hash));
    if (!senhaOk) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
    }
    res.json({
      id_usuario: usuario.id_usuario,
      nome: usuario.nome,
      email: usuario.email,
      verificado: usuario.verificado,
    });
  },

  async listar(req, res) {
    res.json(await Usuarios.listar());
  },

  async buscarPorId(req, res) {
    const usuario = await Usuarios.buscarPorId(req.params.id);
    if (!usuario) return res.status(404).json({ erro: 'Usuário não encontrado.' });
    res.json(usuario);
  },

  async atualizar(req, res) {
    const { nome, email } = req.body;
    if (!nome || !email) {
      return res.status(400).json({ erro: 'Informe nome e email.' });
    }
    try {
      const ok = await Usuarios.atualizar(req.params.id, { nome, email });
      if (!ok) return res.status(404).json({ erro: 'Usuário não encontrado.' });
      res.json({ mensagem: 'Usuário atualizado.' });
    } catch (erro) {
      if (erro.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ erro: 'Esse e-mail já está em uso.' });
      }
      throw erro;
    }
  },

  async deletar(req, res) {
    try {
      const ok = await Usuarios.deletar(req.params.id);
      if (!ok) return res.status(404).json({ erro: 'Usuário não encontrado.' });
      res.json({ mensagem: 'Usuário removido.' });
    } catch (erro) {
      if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({ erro: 'Usuário possui carrinho ou compras e não pode ser removido.' });
      }
      throw erro;
    }
  },
};

module.exports = UsuarioController;
