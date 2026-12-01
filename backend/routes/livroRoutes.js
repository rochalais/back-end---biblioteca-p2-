const express = require('express');
const controller = require('../controllers/livroController');

const router = express.Router();

router.get('/livros', controller.listar);
router.get('/livros/:id', controller.buscarPorId);
router.post('/livros', controller.cadastrar);
router.put('/livros/:id', controller.atualizar);
router.delete('/livros/:id', controller.deletar);

module.exports = router;
