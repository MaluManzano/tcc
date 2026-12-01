
const express = require('express');
const cors = require('cors');
const db = require('./config/database');

const app = express();

app.use(cors());
app.use(express.json());

// ROTAS
app.use('/api/usuarios', require('./routes/UsuarioRoutes'));
app.use('/api/auth', require('./routes/UsuarioRoutes'));

app.use('/api/categorias', require('./routes/CategoriaRoutes'));
app.use('/api/produtos', require('./routes/ProdutoRoutes'));
app.use('/api/carrinho', require('./routes/CarrinhoRoutes'));
app.use('/api/pedidos', require('./routes/CompraRoutes'));
app.use('/api/compras', require('./routes/CompraRoutes'));
app.use('/api/notas-fiscais', require('./routes/NotaFiscalRoutes'));

// ROTA INICIAL
app.get('/', (req, res) => {
    res.json({ mensagem: 'API BioStore funcionando!' });
});

// TRATAMENTO DE ERROS
app.use((erro, req, res, next) => {
    console.error(erro);
    res.status(500).json({
        mensagem: 'Erro interno do servidor.'
    });
});

// CONEXÃO E INICIALIZAÇÃO
async function iniciarServidor() {
    try {
        const conexao = await db.getConnection();

        console.log('Conectado ao banco projeto_integrador com sucesso!');

        conexao.release();

        app.listen(3000, () => {
            console.log('Servidor rodando em http://localhost:3000');
        });

    } catch (erro) {
        console.error('Erro ao conectar no banco:', erro);
    }
}

iniciarServidor();
