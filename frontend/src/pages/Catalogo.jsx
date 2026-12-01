import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Mensagem from '../components/Mensagem.jsx';
import Disponibilidade from '../components/Disponibilidade.jsx';
import { api } from '../services/api.js';

function Catalogo() {
  const [livros, setLivros] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  async function buscarLivros(evento) {
    if (evento) {
      evento.preventDefault();
    }

    setCarregando(true);
    setErro('');

    try {
      const parametros = new URLSearchParams();
      if (titulo.trim()) parametros.append('titulo', titulo.trim());
      if (autor.trim()) parametros.append('autor', autor.trim());

      const dados = await api('/livros?' + parametros.toString());
      setLivros(dados);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarLivros();
  }, []);

  return (
    <div>
      <h1>Catálogo</h1>

      <form className="pesquisa" onSubmit={buscarLivros}>
        <input placeholder="Título" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
        <input placeholder="Autor" value={autor} onChange={(e) => setAutor(e.target.value)} />
        <button type="submit">Pesquisar</button>
      </form>

      <Mensagem tipo="erro" texto={erro} />

      {carregando && <Mensagem tipo="info" texto="Carregando livros..." />}

      {!carregando && !erro && livros.length === 0 && (
        <Mensagem tipo="info" texto="Nenhum livro encontrado." />
      )}

      {!carregando && livros.length > 0 && (
        <table className="tabela">
          <thead>
            <tr>
              <th>Título</th>
              <th>Autor</th>
              <th>Ano</th>
              <th>Disponibilidade</th>
            </tr>
          </thead>
          <tbody>
            {livros.map((livro) => (
              <tr key={livro.id}>
                <td><Link to={'/livros/' + livro.id}>{livro.titulo}</Link></td>
                <td>{livro.autor}</td>
                <td>{livro.ano}</td>
                <td><Disponibilidade livro={livro} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Catalogo;
