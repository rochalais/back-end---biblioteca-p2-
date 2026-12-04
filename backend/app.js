const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerDocumento = require('./swagger.json');
const db = require('./config/db_sequelize');
const authRoutes = require('./routes/authRoutes');
const livroRoutes = require('./routes/livroRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const emprestimoRoutes = require('./routes/emprestimoRoutes');

const app = express();

app.use(express.json());

// libera o front-end (Vite) para chamar a API
app.use(cors({ origin: 'http://localhost:5173' }));

// documentação Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocumento));

app.use(authRoutes);
app.use(livroRoutes);
app.use(usuarioRoutes);
app.use(emprestimoRoutes);

// rota que não existe
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada', codigo: 'ROTA_NAO_ENCONTRADA' });
});

// JSON mal formatado ou erro que não foi tratado no controller
// (não devolve detalhes do erro para quem chamou a API)
app.use((erro, req, res, next) => {
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido', codigo: 'JSON_INVALIDO' });
  }
  console.log(erro);
  res.status(500).json({ erro: 'Erro interno no servidor', codigo: 'ERRO_INTERNO' });
});

// cria as tabelas que ainda não existem e depois sobe o servidor
db.sequelize.sync().then(() => {
  app.listen(8081, function () {
    console.log('Servidor no http://localhost:8081');
    console.log('Swagger no http://localhost:8081/api-docs');
  });
}).catch((erro) => {
  console.log('Erro ao conectar no banco de dados:', erro.message);
});
