module.exports = (sequelize, Sequelize) => {

    const Usuario = sequelize.define('usuario', {
        id: {
            type: Sequelize.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true
        },
        nome: {
            type: Sequelize.TEXT,
            allowNull: false
        },
        email: {
            type: Sequelize.TEXT,
            allowNull: false,
            unique: true
        },
        senhaHash: {
            type: Sequelize.TEXT,
            allowNull: false,
            field: 'senha_hash'
        },
        perfil: {
            type: Sequelize.TEXT,
            allowNull: false,
            defaultValue: 'usuario'
        },
        ativo: {
            type: Sequelize.BOOLEAN,
            allowNull: false,
            defaultValue: true
        }
    }, {
        tableName: 'usuario',
        timestamps: false
    });

    return Usuario;
}
