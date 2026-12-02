const express = require('express');
const controller = require('../controllers/usuarioController');

const router = express.Router();

router.get('/usuarios', controller.listar);
router.post('/usuarios', controller.cadastrar);
router.put('/usuarios/:id', controller.atualizar);

module.exports = router;
