const Sequelize = require('sequelize');

// os dados de conexão ficam no arquivo .env (ver o .env.example)
const sequelize = new Sequelize(
  process.env.DB_NOME,
  process.env.DB_USUARIO,
  process.env.DB_SENHA,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORTA,
    dialect: 'postgres',
    logging: false
  }
);

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.livro = require('../models/livro.js')(sequelize, Sequelize);
db.usuario = require('../models/usuario.js')(sequelize, Sequelize);

module.exports = db;
