const bcrypt = require('bcryptjs');
const db = require('./config/db_sequelize');

// ATENÇÃO: apaga todas as tabelas, cria de novo e coloca os dados de teste
async function popularBanco() {

    try {

        await db.sequelize.sync({ force: true });

        await db.usuario.bulkCreate([
            { nome: 'Administrador', email: 'admin@biblioteca.test', senhaHash: await bcrypt.hash('admin123', 10), perfil: 'admin' },
            { nome: 'Maria Souza', email: 'usuario@biblioteca.test', senhaHash: await bcrypt.hash('usuario123', 10), perfil: 'usuario' },
            { nome: 'João Pereira', email: 'joao@biblioteca.test', senhaHash: await bcrypt.hash('usuario123', 10), perfil: 'usuario' }
        ]);

        await db.livro.bulkCreate([
            { titulo: 'Dom Casmurro', autor: 'Machado de Assis', isbn: '9788500000011', ano: 1899, quantidadeTotal: 3, quantidadeDisponivel: 3 },
            { titulo: 'Memórias Póstumas de Brás Cubas', autor: 'Machado de Assis', isbn: '9788500000028', ano: 1881, quantidadeTotal: 2, quantidadeDisponivel: 2 },
            { titulo: 'O Cortiço', autor: 'Aluísio Azevedo', isbn: '9788500000035', ano: 1890, quantidadeTotal: 2, quantidadeDisponivel: 2 },
            { titulo: 'Vidas Secas', autor: 'Graciliano Ramos', isbn: '9788500000042', ano: 1938, quantidadeTotal: 1, quantidadeDisponivel: 1 },
            { titulo: 'A Hora da Estrela', autor: 'Clarice Lispector', isbn: '9788500000059', ano: 1977, quantidadeTotal: 1, quantidadeDisponivel: 1 }
        ]);

        console.log('Banco populado com os dados de teste');

    } catch (erro) {

        console.log('Erro ao popular o banco:', erro.message);

    }

    await db.sequelize.close();
}

popularBanco();
