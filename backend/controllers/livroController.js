const db = require('../config/db_sequelize');
const { Op } = require('sequelize');

function inteiro(valor) {
  return valor !== null && valor !== '' && Number.isInteger(Number(valor));
}

function textoVazio(valor) {
  return valor === undefined || valor === null || String(valor).trim() === '';
}

// confere os dados do livro e devolve a mensagem de erro (ou null se estiver tudo certo)
function validarLivro(dados) {
  if (textoVazio(dados.titulo) || textoVazio(dados.autor)) {
    return 'Título e autor são obrigatórios';
  }
  if (textoVazio(dados.isbn)) {
    return 'ISBN é obrigatório';
  }
  if (!inteiro(dados.ano) || Number(dados.ano) <= 0) {
    return 'Ano inválido';
  }
  if (!inteiro(dados.quantidadeTotal) || Number(dados.quantidadeTotal) < 0) {
    return 'A quantidade de exemplares deve ser um número inteiro não negativo';
  }
  return null;
}

// GET /livros
// GET /livros?titulo=dom&autor=machado
exports.listar = async (req, res) => {
  try {
    const filtro = {};

    if (req.query.titulo) {
      filtro.titulo = { [Op.iLike]: '%' + req.query.titulo + '%' };
    }
    if (req.query.autor) {
      filtro.autor = { [Op.iLike]: '%' + req.query.autor + '%' };
    }

    const livros = await db.livro.findAll({
      where: filtro,
      order: [['titulo', 'ASC']]
    });

    res.json(livros);
  } catch (erro) {
    console.log(erro);
    res.status(500).json({ erro: 'Erro ao listar livros', codigo: 'ERRO_INTERNO' });
  }
};

// GET /livros/:id
exports.buscarPorId = async (req, res) => {
  try {
    if (!inteiro(req.params.id)) {
      return res.status(400).json({ erro: 'Id inválido', codigo: 'ID_INVALIDO' });
    }

    const livro = await db.livro.findByPk(req.params.id);

    if (!livro) {
      return res.status(404).json({ erro: 'Livro não encontrado', codigo: 'LIVRO_NAO_ENCONTRADO' });
    }

    res.json(livro);
  } catch (erro) {
    console.log(erro);
    res.status(500).json({ erro: 'Erro ao buscar livro', codigo: 'ERRO_INTERNO' });
  }
};

// POST /livros
exports.cadastrar = async (req, res) => {
  try {
    const dados = req.body || {};
    const mensagem = validarLivro(dados);

    if (mensagem) {
      return res.status(400).json({ erro: mensagem, codigo: 'DADOS_INVALIDOS' });
    }

    const isbn = String(dados.isbn).trim();
    const existe = await db.livro.findOne({ where: { isbn: isbn } });

    if (existe) {
      return res.status(409).json({ erro: 'Já existe um livro com esse ISBN', codigo: 'ISBN_DUPLICADO' });
    }

    // quando cadastra, todos os exemplares estão disponíveis
    const livro = await db.livro.create({
      titulo: String(dados.titulo).trim(),
      autor: String(dados.autor).trim(),
      isbn: isbn,
      ano: dados.ano,
      quantidadeTotal: dados.quantidadeTotal,
      quantidadeDisponivel: dados.quantidadeTotal
    });

    res.status(201).json(livro);
  } catch (erro) {
    console.log(erro);
    res.status(500).json({ erro: 'Erro ao cadastrar livro', codigo: 'ERRO_INTERNO' });
  }
};

// PUT /livros/:id
exports.atualizar = async (req, res) => {
  try {
    if (!inteiro(req.params.id)) {
      return res.status(400).json({ erro: 'Id inválido', codigo: 'ID_INVALIDO' });
    }

    const dados = req.body || {};
    const mensagem = validarLivro(dados);

    if (mensagem) {
      return res.status(400).json({ erro: mensagem, codigo: 'DADOS_INVALIDOS' });
    }

    const livro = await db.livro.findByPk(req.params.id);

    if (!livro) {
      return res.status(404).json({ erro: 'Livro não encontrado', codigo: 'LIVRO_NAO_ENCONTRADO' });
    }

    const isbn = String(dados.isbn).trim();
    const outroLivro = await db.livro.findOne({ where: { isbn: isbn } });

    if (outroLivro && outroLivro.id !== livro.id) {
      return res.status(409).json({ erro: 'Já existe um livro com esse ISBN', codigo: 'ISBN_DUPLICADO' });
    }

    // a quantidade disponível é calculada aqui: total novo menos o que está emprestado
    const emprestados = livro.quantidadeTotal - livro.quantidadeDisponivel;
    const disponivel = Number(dados.quantidadeTotal) - emprestados;

    if (disponivel < 0) {
      return res.status(400).json({
        erro: 'A quantidade total não pode ser menor que a quantidade emprestada (' + emprestados + ')',
        codigo: 'DADOS_INVALIDOS'
      });
    }

    await livro.update({
      titulo: String(dados.titulo).trim(),
      autor: String(dados.autor).trim(),
      isbn: isbn,
      ano: dados.ano,
      quantidadeTotal: dados.quantidadeTotal,
      quantidadeDisponivel: disponivel
    });

    res.json(livro);
  } catch (erro) {
    console.log(erro);
    res.status(500).json({ erro: 'Erro ao atualizar livro', codigo: 'ERRO_INTERNO' });
  }
};

// DELETE /livros/:id
exports.deletar = async (req, res) => {
  try {
    if (!inteiro(req.params.id)) {
      return res.status(400).json({ erro: 'Id inválido', codigo: 'ID_INVALIDO' });
    }

    const livro = await db.livro.findByPk(req.params.id);

    if (!livro) {
      return res.status(404).json({ erro: 'Livro não encontrado', codigo: 'LIVRO_NAO_ENCONTRADO' });
    }

    await livro.destroy();

    res.status(204).send();
  } catch (erro) {
    // livro que já teve empréstimo não pode ser apagado (o banco bloqueia pela chave estrangeira)
    if (erro.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        erro: 'Este livro tem empréstimos registrados e não pode ser excluído',
        codigo: 'LIVRO_COM_EMPRESTIMOS'
      });
    }
    console.log(erro);
    res.status(500).json({ erro: 'Erro ao excluir livro', codigo: 'ERRO_INTERNO' });
  }
};
