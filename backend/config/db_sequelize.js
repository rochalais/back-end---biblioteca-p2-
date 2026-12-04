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
db.emprestimo = require('../models/emprestimo.js')(sequelize, Sequelize);

// onDelete NO ACTION: o banco não deixa apagar livro ou usuário que tenha empréstimo
// (sem isso o padrão do Sequelize é CASCADE, que apagaria o histórico junto)
db.usuario.hasMany(db.emprestimo, {foreignKey: 'usuarioId', onDelete: 'NO ACTION'});
db.emprestimo.belongsTo(db.usuario, {foreignKey: 'usuarioId', onDelete: 'NO ACTION'});

db.livro.hasMany(db.emprestimo, {foreignKey: 'livroId', onDelete: 'NO ACTION'});
db.emprestimo.belongsTo(db.livro, {foreignKey: 'livroId', onDelete: 'NO ACTION'});

module.exports = db;
