const express = require('express');
const controller = require('../controllers/livroController');
const { autenticar, somenteAdmin } = require('../middlewares/auth');

const router = express.Router();

// qualquer usuário logado consulta, só o admin altera
router.get('/livros', autenticar, controller.listar);
router.get('/livros/:id', autenticar, controller.buscarPorId);
router.post('/livros', autenticar, somenteAdmin, controller.cadastrar);
router.put('/livros/:id', autenticar, somenteAdmin, controller.atualizar);
router.delete('/livros/:id', autenticar, somenteAdmin, controller.deletar);

module.exports = router;
