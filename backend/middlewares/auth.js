const jwt = require('jsonwebtoken');
const db = require('../config/db_sequelize');

// confere o token enviado no cabeçalho Authorization: Bearer <token>
async function autenticar(req, res, next) {
    const cabecalho = req.headers.authorization;

    if (!cabecalho || !cabecalho.startsWith('Bearer ')) {
        return res.status(401).json({ erro: 'Token não informado', codigo: 'TOKEN_AUSENTE' });
    }

    let dadosToken;

    try {
        dadosToken = jwt.verify(cabecalho.slice(7), process.env.JWT_SECRET);
    } catch (erro) {
        if (erro.name === 'TokenExpiredError') {
            return res.status(401).json({ erro: 'Sessão expirada, faça login novamente', codigo: 'TOKEN_EXPIRADO' });
        }
        return res.status(401).json({ erro: 'Token inválido', codigo: 'TOKEN_INVALIDO' });
    }

    // busca o usuário no banco a cada requisição: o perfil usado é o do banco
    // e uma conta desativada perde o acesso na hora, mesmo com token válido
    const usuario = await db.usuario.findByPk(dadosToken.id);

    if (!usuario || !usuario.ativo) {
        return res.status(401).json({ erro: 'Usuário desativado ou inexistente', codigo: 'USUARIO_INATIVO' });
    }

    req.usuario = { id: usuario.id, perfil: usuario.perfil };
    next();
}

// usar depois do autenticar: só deixa passar administrador
function somenteAdmin(req, res, next) {
    if (req.usuario.perfil !== 'admin') {
        return res.status(403).json({ erro: 'Acesso permitido apenas para administradores', codigo: 'ACESSO_NEGADO' });
    }
    next();
}

module.exports = { autenticar, somenteAdmin };
