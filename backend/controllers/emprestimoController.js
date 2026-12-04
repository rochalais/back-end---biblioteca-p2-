const db = require('../config/db_sequelize');

function inteiroValido(valor) {
    return Number.isInteger(Number(valor)) && Number(valor) > 0;
}

// aceita só datas no formato AAAA-MM-DD
function dataValida(valor) {
    return /^\d{4}-\d{2}-\d{2}$/.test(valor) && !isNaN(new Date(valor).getTime());
}

// data de hoje no formato AAAA-MM-DD
function hoje() {
    const agora = new Date();
    const mes = String(agora.getMonth() + 1).padStart(2, '0');
    const dia = String(agora.getDate()).padStart(2, '0');
    return agora.getFullYear() + '-' + mes + '-' + dia;
}


// GET /emprestimos
// GET /emprestimos?status=ativo  (ou devolvido)

exports.listar = async (req, res) => {

    try {

        const filtro = {};

        if (req.query.status) {

            if (req.query.status !== 'ativo' && req.query.status !== 'devolvido') {
                return res.status(400).json({ erro: 'Status deve ser ativo ou devolvido', codigo: 'DADOS_INVALIDOS' });
            }

            filtro.status = req.query.status;
        }

        const emprestimos = await db.emprestimo.findAll({
            where: filtro,
            include: [
                { model: db.usuario, attributes: ['id', 'nome', 'email'] },
                { model: db.livro, attributes: ['id', 'titulo', 'autor'] }
            ],
            order: [['id', 'DESC']]
        });

        res.json(emprestimos);

    } catch (erro) {

        console.log(erro);
        res.status(500).json({ erro: 'Erro ao listar empréstimos', codigo: 'ERRO_INTERNO' });

    }
};


// GET /emprestimos/meus
// o id vem do token, então cada usuário só enxerga os próprios empréstimos

exports.listarMeus = async (req, res) => {

    try {

        const emprestimos = await db.emprestimo.findAll({
            where: {
                usuarioId: req.usuario.id
            },
            include: [
                { model: db.livro, attributes: ['id', 'titulo', 'autor'] }
            ],
            order: [['id', 'DESC']]
        });

        res.json(emprestimos);

    } catch (erro) {

        console.log(erro);
        res.status(500).json({ erro: 'Erro ao listar seus empréstimos', codigo: 'ERRO_INTERNO' });

    }
};


// POST /emprestimos

exports.cadastrar = async (req, res) => {

    try {

        const dados = req.body || {};

        if (!dados.usuarioId || !dados.livroId || !dados.dataPrevista) {
            return res.status(400).json({ erro: 'Os campos usuarioId, livroId e dataPrevista são obrigatórios', codigo: 'DADOS_INVALIDOS' });
        }

        if (!inteiroValido(dados.usuarioId) || !inteiroValido(dados.livroId)) {
            return res.status(400).json({ erro: 'usuarioId e livroId devem ser números inteiros', codigo: 'DADOS_INVALIDOS' });
        }

        if (!dataValida(dados.dataPrevista)) {
            return res.status(400).json({ erro: 'Data prevista inválida (use AAAA-MM-DD)', codigo: 'DADOS_INVALIDOS' });
        }

        const dataEmprestimo = hoje();

        if (dados.dataPrevista < dataEmprestimo) {
            return res.status(400).json({ erro: 'A data prevista não pode ser anterior à data do empréstimo', codigo: 'DADOS_INVALIDOS' });
        }

        const usuario = await db.usuario.findByPk(dados.usuarioId);

        if (!usuario) {
            return res.status(404).json({ erro: 'Usuário não encontrado', codigo: 'USUARIO_NAO_ENCONTRADO' });
        }

        if (!usuario.ativo) {
            return res.status(409).json({ erro: 'Usuário desativado não pode pegar livros', codigo: 'USUARIO_INATIVO' });
        }

        const livroExiste = await db.livro.findByPk(dados.livroId);

        if (!livroExiste) {
            return res.status(404).json({ erro: 'Livro não encontrado', codigo: 'LIVRO_NAO_ENCONTRADO' });
        }

        // tudo dentro de uma transação: ou registra o empréstimo E diminui a
        // disponibilidade, ou não faz nenhum dos dois
        const emprestimo = await db.sequelize.transaction(async (t) => {

            // lock: trava a linha do livro (SELECT ... FOR UPDATE). Se chegar outro
            // empréstimo do mesmo livro ao mesmo tempo, ele espera esta transação
            // terminar e já lê a quantidade atualizada
            const livro = await db.livro.findByPk(dados.livroId, {
                transaction: t,
                lock: t.LOCK.UPDATE
            });

            if (livro.quantidadeDisponivel < 1) {
                return null;
            }

            await livro.update({
                quantidadeDisponivel: livro.quantidadeDisponivel - 1
            }, { transaction: t });

            return db.emprestimo.create({
                usuarioId: dados.usuarioId,
                livroId: dados.livroId,
                dataEmprestimo: dataEmprestimo,
                dataPrevista: dados.dataPrevista,
                status: 'ativo'
            }, { transaction: t });
        });

        if (!emprestimo) {
            return res.status(409).json({ erro: 'Livro indisponível para empréstimo', codigo: 'LIVRO_INDISPONIVEL' });
        }

        res.status(201).json(emprestimo);

    } catch (erro) {

        console.log(erro);
        res.status(500).json({ erro: 'Erro ao registrar empréstimo', codigo: 'ERRO_INTERNO' });

    }
};


// PATCH /emprestimos/:id/devolucao

exports.devolver = async (req, res) => {

    try {

        if (!inteiroValido(req.params.id)) {
            return res.status(400).json({ erro: 'Id inválido', codigo: 'ID_INVALIDO' });
        }

        const existe = await db.emprestimo.findByPk(req.params.id);

        if (!existe) {
            return res.status(404).json({ erro: 'Empréstimo não encontrado', codigo: 'EMPRESTIMO_NAO_ENCONTRADO' });
        }

        const devolvido = await db.sequelize.transaction(async (t) => {

            // trava o empréstimo para a mesma devolução não ser registrada duas vezes
            const emprestimo = await db.emprestimo.findByPk(req.params.id, {
                transaction: t,
                lock: t.LOCK.UPDATE
            });

            if (emprestimo.status === 'devolvido') {
                return null;
            }

            await emprestimo.update({
                status: 'devolvido',
                dataDevolucao: hoje()
            }, { transaction: t });

            const livro = await db.livro.findByPk(emprestimo.livroId, {
                transaction: t,
                lock: t.LOCK.UPDATE
            });

            await livro.update({
                quantidadeDisponivel: livro.quantidadeDisponivel + 1
            }, { transaction: t });

            return emprestimo;
        });

        if (!devolvido) {
            return res.status(409).json({ erro: 'Este empréstimo já foi devolvido', codigo: 'DEVOLUCAO_DUPLICADA' });
        }

        res.json(devolvido);

    } catch (erro) {

        console.log(erro);
        res.status(500).json({ erro: 'Erro ao registrar devolução', codigo: 'ERRO_INTERNO' });

    }
};
