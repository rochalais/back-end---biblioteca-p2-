import { useEffect, useState } from 'react';
import Mensagem from '../components/Mensagem.jsx';
import Disponibilidade from '../components/Disponibilidade.jsx';
import LivroForm from '../components/LivroForm.jsx';
import { api } from '../services/api.js';

function AdminLivros() {
  const [livros, setLivros] = useState([]);
  const [livroEditando, setLivroEditando] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });

  async function carregarLivros() {
    try {
      const dados = await api('/livros');
      setLivros(dados);
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message });
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarLivros();
  }, []);

  // cadastra (POST) ou edita (PUT), dependendo se tem livro sendo editado
  async function salvar(dados) {
    setSalvando(true);
    setMensagem({ tipo: '', texto: '' });

    try {
      if (livroEditando) {
        await api('/livros/' + livroEditando.id, 'PUT', dados);
        setMensagem({ tipo: 'sucesso', texto: 'Livro atualizado.' });
        setLivroEditando(null);
      } else {
        await api('/livros', 'POST', dados);
        setMensagem({ tipo: 'sucesso', texto: 'Livro cadastrado.' });
      }
      await carregarLivros();
      return true;
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message });
      return false;
    } finally {
      setSalvando(false);
    }
  }

  function editar(livro) {
    setLivroEditando(livro);
    window.scrollTo(0, 0);
  }

  async function excluir(livro) {
    if (!window.confirm('Excluir o livro "' + livro.titulo + '"?')) {
      return;
    }

    setMensagem({ tipo: 'info', texto: 'Excluindo...' });

    try {
      await api('/livros/' + livro.id, 'DELETE');
      setMensagem({ tipo: 'sucesso', texto: 'Livro excluído.' });
      await carregarLivros();
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message });
    }
  }

  return (
    <div>
      <h1>Administração de livros</h1>

      <Mensagem tipo={mensagem.tipo} texto={mensagem.texto} />

      <LivroForm
        livro={livroEditando}
        onSalvar={salvar}
        onCancelar={() => setLivroEditando(null)}
        salvando={salvando}
      />

      {carregando && <Mensagem tipo="info" texto="Carregando livros..." />}

      {!carregando && (
        <table className="tabela">
          <thead>
            <tr>
              <th>Título</th>
              <th>Autor</th>
              <th>ISBN</th>
              <th>Ano</th>
              <th>Disponibilidade</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {livros.map((livro) => (
              <tr key={livro.id}>
                <td>{livro.titulo}</td>
                <td>{livro.autor}</td>
                <td>{livro.isbn}</td>
                <td>{livro.ano}</td>
                <td><Disponibilidade livro={livro} /></td>
                <td className="acoes">
                  <button className="secundario" onClick={() => editar(livro)}>Editar</button>
                  <button className="perigo" onClick={() => excluir(livro)}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminLivros;
