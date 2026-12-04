const express = require('express');

const controller = require('../controllers/emprestimoController');
const { autenticar, somenteAdmin } = require('../middlewares/auth');

const router = express.Router();

// Rota do usuário logado (admin ou comum)
router.get('/emprestimos/meus', autenticar, controller.listarMeus);

// Rotas do administrador
router.get('/emprestimos', autenticar, somenteAdmin, controller.listar);
router.post('/emprestimos', autenticar, somenteAdmin, controller.cadastrar);
router.patch('/emprestimos/:id/devolucao', autenticar, somenteAdmin, controller.devolver);

module.exports = router;
