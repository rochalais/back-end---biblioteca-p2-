const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db_sequelize');

// POST /auth/login
exports.login = async (req, res) => {
    try {
        const dados = req.body || {};

        if (!dados.email || !dados.senha) {
            return res.status(400).json({ erro: 'Informe o e-mail e a senha', codigo: 'DADOS_INVALIDOS' });
        }

        const usuario = await db.usuario.findOne({ where: { email: String(dados.email).trim().toLowerCase() } });

        // mesma mensagem para e-mail ou senha errados, assim não dá pra descobrir quais e-mails existem
        if (!usuario || !(await bcrypt.compare(String(dados.senha), usuario.senhaHash))) {
            return res.status(401).json({ erro: 'E-mail ou senha inválidos', codigo: 'LOGIN_INVALIDO' });
        }

        if (!usuario.ativo) {
            return res.status(403).json({ erro: 'Conta desativada, procure a biblioteca', codigo: 'USUARIO_INATIVO' });
        }

        const token = jwt.sign(
            { id: usuario.id, perfil: usuario.perfil },
            process.env.JWT_SECRET,
            { expiresIn: '2h' }
        );

        res.json({
            token: token,
            usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil }
        });
    } catch (erro) {
        console.log(erro);
        res.status(500).json({ erro: 'Erro ao fazer login', codigo: 'ERRO_INTERNO' });
    }
};
