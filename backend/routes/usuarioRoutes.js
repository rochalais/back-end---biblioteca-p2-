const express = require('express');
const controller = require('../controllers/usuarioController');
const { autenticar, somenteAdmin } = require('../middlewares/auth');

const router = express.Router();

// todas as rotas de usuários são só do administrador
router.get('/usuarios', autenticar, somenteAdmin, controller.listar);
router.post('/usuarios', autenticar, somenteAdmin, controller.cadastrar);
router.put('/usuarios/:id', autenticar, somenteAdmin, controller.atualizar);

module.exports = router;
