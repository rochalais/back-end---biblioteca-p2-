import { useEffect, useState } from 'react';
import Mensagem from './Mensagem.jsx';

const livroVazio = { titulo: '', autor: '', isbn: '', ano: '', quantidadeTotal: '' };

// formulário usado tanto para cadastrar quanto para editar um livro
// livro: livro sendo editado (ou null para cadastro novo)
// onSalvar: função que envia para a API e devolve true se deu certo
function LivroForm({ livro, onSalvar, onCancelar, salvando }) {
  const [dados, setDados] = useState(livroVazio);
  const [erro, setErro] = useState('');

  // quando escolhe um livro para editar, preenche os campos
  useEffect(() => {
    if (livro) {
      setDados({
        titulo: livro.titulo,
        autor: livro.autor,
        isbn: livro.isbn,
        ano: String(livro.ano),
        quantidadeTotal: String(livro.quantidadeTotal)
      });
    } else {
      setDados(livroVazio);
    }
    setErro('');
  }, [livro]);

  function alterarCampo(evento) {
    setDados({ ...dados, [evento.target.name]: evento.target.value });
  }

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');

    if (!dados.titulo.trim() || !dados.autor.trim() || !dados.isbn.trim() || !dados.ano || dados.quantidadeTotal === '') {
      setErro('Preencha todos os campos.');
      return;
    }

    const deuCerto = await onSalvar({
      titulo: dados.titulo,
      autor: dados.autor,
      isbn: dados.isbn,
      ano: Number(dados.ano),
      quantidadeTotal: Number(dados.quantidadeTotal)
    });

    if (deuCerto && !livro) {
      setDados(livroVazio);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <h2>{livro ? 'Editar livro' : 'Cadastrar livro'}</h2>

      <Mensagem tipo="erro" texto={erro} />

      <label>
        Título
        <input name="titulo" value={dados.titulo} onChange={alterarCampo} />
      </label>

      <label>
        Autor
        <input name="autor" value={dados.autor} onChange={alterarCampo} />
      </label>

      <label>
        ISBN
        <input name="isbn" value={dados.isbn} onChange={alterarCampo} />
      </label>

      <label>
        Ano
        <input name="ano" type="number" value={dados.ano} onChange={alterarCampo} />
      </label>

      <label>
        Quantidade de exemplares
        <input name="quantidadeTotal" type="number" min="0" value={dados.quantidadeTotal} onChange={alterarCampo} />
      </label>

      <div className="botoes">
        <button type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
        {livro && <button type="button" className="secundario" onClick={onCancelar}>Cancelar</button>}
      </div>
    </form>
  );
}

export default LivroForm;
