import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Mensagem from '../components/Mensagem.jsx';
import Disponibilidade from '../components/Disponibilidade.jsx';
import { api } from '../services/api.js';

function DetalhesLivro() {
  const { id } = useParams();
  const [livro, setLivro] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    api('/livros/' + id)
      .then((dados) => setLivro(dados))
      .catch((e) => setErro(e.message));
  }, [id]);

  return (
    <div>
      <Link to="/livros">&larr; Voltar ao catálogo</Link>

      <Mensagem tipo="erro" texto={erro} />

      {!livro && !erro && <Mensagem tipo="info" texto="Carregando..." />}

      {livro && (
        <div className="detalhes">
          <h1>{livro.titulo}</h1>
          <p><strong>Autor:</strong> {livro.autor}</p>
          <p><strong>Ano:</strong> {livro.ano}</p>
          <p><strong>ISBN:</strong> {livro.isbn}</p>
          <p><strong>Exemplares:</strong> {livro.quantidadeTotal}</p>
          <p><strong>Disponíveis:</strong> {livro.quantidadeDisponivel}</p>
          <Disponibilidade livro={livro} />
        </div>
      )}
    </div>
  );
}

export default DetalhesLivro;
