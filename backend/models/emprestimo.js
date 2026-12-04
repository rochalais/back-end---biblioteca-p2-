module.exports = (sequelize, Sequelize) => {

    const Emprestimo = sequelize.define('emprestimo', {
        id: {
            type: Sequelize.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true
        },

        usuarioId: {
            type: Sequelize.INTEGER,
            allowNull: false,
            field: 'usuario_id'
        },

        livroId: {
            type: Sequelize.INTEGER,
            allowNull: false,
            field: 'livro_id'
        },

        dataEmprestimo: {
            type: Sequelize.DATEONLY,
            allowNull: false,
            field: 'data_emprestimo'
        },

        dataPrevista: {
            type: Sequelize.DATEONLY,
            allowNull: false,
            field: 'data_prevista'
        },

        // fica vazia até o livro ser devolvido
        dataDevolucao: {
            type: Sequelize.DATEONLY,
            allowNull: true,
            field: 'data_devolucao'
        },

        // ativo ou devolvido
        status: {
            type: Sequelize.TEXT,
            allowNull: false,
            defaultValue: 'ativo'
        }
    }, {
        tableName: 'emprestimo',
        timestamps: false
    });

    return Emprestimo;
}
