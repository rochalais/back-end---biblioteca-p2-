module.exports = (sequelize, Sequelize) => {
  const Livro = sequelize.define('livro', {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true
    },
    titulo: {
      type: Sequelize.TEXT,
      allowNull: false
    },
    autor: {
      type: Sequelize.TEXT,
      allowNull: false
    },
    isbn: {
      type: Sequelize.TEXT,
      allowNull: false,
      unique: true
    },
    ano: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    quantidadeTotal: {
      type: Sequelize.INTEGER,
      allowNull: false,
      field: 'quantidade_total'
    },
    quantidadeDisponivel: {
      type: Sequelize.INTEGER,
      allowNull: false,
      field: 'quantidade_disponivel'
    }
  }, {
    tableName: 'livro',
    timestamps: false
  });

  return Livro;
}
