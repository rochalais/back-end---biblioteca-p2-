const db = require('../config/db_sequelize');
const bcrypt = require('bcryptjs');

// campos que podem sair nas respostas (o hash da senha nunca é devolvido)
const camposPublicos = ['id', 'nome', 'email', 'perfil', 'ativo'];

function dadosPublicos(usuario) {
    return {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
        ativo: usuario.ativo
    };
}

// confere os dados do usuário e devolve a mensagem de erro (ou null se estiver tudo certo)
function validarUsuario(dados, senhaObrigatoria) {

    if (!dados.nome || !String(dados.nome).trim() || !dados.email) {
        return 'Nome e e-mail são obrigatórios';
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email);

    if (!emailValido) {
        return 'E-mail inválido';
    }

    if (dados.perfil !== 'admin' && dados.perfil !== 'usuario') {
        return 'Perfil deve ser admin ou usuario';
    }

    // na edição a senha é opcional, só troca se for informada
    if (senhaObrigatoria || dados.senha) {
        if (!dados.senha || String(dados.senha).length < 6) {
            return 'A senha deve ter pelo menos 6 caracteres';
        }
    }

    return null;
}

// GET /usuarios
exports.listar = async (req, res) => {

    try {

        const usuarios = await db.usuario.findAll({
            attributes: camposPublicos,
            order: [['nome', 'ASC']]
        });

        res.json(usuarios);

    } catch (erro) {

        console.log(erro);
        res.status(500).json({ erro: 'Erro ao listar usuários', codigo: 'ERRO_INTERNO' });

    }

};

// POST /usuarios
exports.cadastrar = async (req, res) => {

    try {

        const dados = req.body || {};

        if (!dados.perfil) {
            dados.perfil = 'usuario';
        }

        const mensagem = validarUsuario(dados, true);

        if (mensagem) {
            return res.status(400).json({ erro: mensagem, codigo: 'DADOS_INVALIDOS' });
        }

        const email = String(dados.email).trim().toLowerCase();

        const existe = await db.usuario.findOne({
            where: {
                email: email
            }
        });

        if (existe) {
            return res.status(409).json({ erro: 'E-mail já cadastrado', codigo: 'EMAIL_DUPLICADO' });
        }

        const senhaHash = await bcrypt.hash(String(dados.senha), 10);

        const usuario = await db.usuario.create({
            nome: String(dados.nome).trim(),
            email: email,
            senhaHash: senhaHash,
            perfil: dados.perfil
        });

        res.status(201).json(dadosPublicos(usuario));

    } catch (erro) {

        console.log(erro);
        res.status(500).json({ erro: 'Erro ao cadastrar usuário', codigo: 'ERRO_INTERNO' });

    }

};

// PUT /usuarios/:id
// também serve para desativar ou reativar a conta (campo ativo)
exports.atualizar = async (req, res) => {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({ erro: 'Id inválido', codigo: 'ID_INVALIDO' });
        }

        const dados = req.body || {};
        const mensagem = validarUsuario(dados, false);

        if (mensagem) {
            return res.status(400).json({ erro: mensagem, codigo: 'DADOS_INVALIDOS' });
        }

        const usuario = await db.usuario.findByPk(id);

        if (!usuario) {
            return res.status(404).json({ erro: 'Usuário não encontrado', codigo: 'USUARIO_NAO_ENCONTRADO' });
        }

        const email = String(dados.email).trim().toLowerCase();

        const outroUsuario = await db.usuario.findOne({
            where: {
                email: email
            }
        });

        if (outroUsuario && outroUsuario.id !== usuario.id) {
            return res.status(409).json({ erro: 'E-mail já cadastrado', codigo: 'EMAIL_DUPLICADO' });
        }

        const campos = {
            nome: String(dados.nome).trim(),
            email: email,
            perfil: dados.perfil
        };

        if (dados.ativo !== undefined) {
            campos.ativo = dados.ativo === true;
        }

        if (dados.senha) {
            campos.senhaHash = await bcrypt.hash(String(dados.senha), 10);
        }

        await usuario.update(campos);

        res.json(dadosPublicos(usuario));

    } catch (erro) {

        console.log(erro);
        res.status(500).json({ erro: 'Erro ao atualizar usuário', codigo: 'ERRO_INTERNO' });

    }

};
