import { useEffect, useState } from 'react';
import Mensagem from '../components/Mensagem.jsx';
import TabelaEmprestimos from '../components/TabelaEmprestimos.jsx';
import { api } from '../services/api.js';

// data de daqui a 7 dias no formato AAAA-MM-DD (sugestão para a devolução)
function dataDaquiUmaSemana() {
  const data = new Date();
  data.setDate(data.getDate() + 7);
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return data.getFullYear() + '-' + mes + '-' + dia;
}

function Emprestimos() {
  const [emprestimos, setEmprestimos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [livros, setLivros] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [usuarioId, setUsuarioId] = useState('');
  const [livroId, setLivroId] = useState('');
  const [dataPrevista, setDataPrevista] = useState(dataDaquiUmaSemana());
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });

  async function carregarEmprestimos() {
    setCarregando(true);
    try {
      const dados = await api('/emprestimos' + (filtro ? '?status=' + filtro : ''));
      setEmprestimos(dados);
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message });
    } finally {
      setCarregando(false);
    }
  }

  // usuários e livros para preencher as opções do formulário
  async function carregarOpcoes() {
    try {
      const [listaUsuarios, listaLivros] = await Promise.all([api('/usuarios'), api('/livros')]);
      setUsuarios(listaUsuarios.filter((usuario) => usuario.ativo));
      setLivros(listaLivros);
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message });
    }
  }

  useEffect(() => {
    carregarOpcoes();
  }, []);

  useEffect(() => {
    carregarEmprestimos();
  }, [filtro]);

  async function registrar(evento) {
    evento.preventDefault();

    if (!usuarioId || !livroId || !dataPrevista) {
      setMensagem({ tipo: 'erro', texto: 'Escolha o usuário, o livro e a data prevista de devolução.' });
      return;
    }

    setSalvando(true);
    setMensagem({ tipo: '', texto: '' });

    try {
      await api('/emprestimos', 'POST', {
        usuarioId: Number(usuarioId),
        livroId: Number(livroId),
        dataPrevista: dataPrevista
      });
      setMensagem({ tipo: 'sucesso', texto: 'Empréstimo registrado.' });
      setLivroId('');
      await carregarEmprestimos();
      await carregarOpcoes();
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message });
    } finally {
      setSalvando(false);
    }
  }

  async function devolver(emprestimo) {
    if (!window.confirm('Registrar a devolução de "' + emprestimo.livro.titulo + '"?')) {
      return;
    }

    try {
      await api('/emprestimos/' + emprestimo.id + '/devolucao', 'PATCH');
      setMensagem({ tipo: 'sucesso', texto: 'Devolução registrada.' });
      await carregarEmprestimos();
      await carregarOpcoes();
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message });
    }
  }

  return (
    <div>
      <h1>Empréstimos</h1>

      <Mensagem tipo={mensagem.tipo} texto={mensagem.texto} />

      <form className="formulario" onSubmit={registrar}>
        <h2>Registrar empréstimo</h2>

        <label>
          Usuário
          <select value={usuarioId} onChange={(e) => setUsuarioId(e.target.value)}>
            <option value="">Selecione...</option>
            {usuarios.map((usuario) => (
              <option key={usuario.id} value={usuario.id}>{usuario.nome} ({usuario.email})</option>
            ))}
          </select>
        </label>

        <label>
          Livro
          <select value={livroId} onChange={(e) => setLivroId(e.target.value)}>
            <option value="">Selecione...</option>
            {livros.map((livro) => (
              <option key={livro.id} value={livro.id}>
                {livro.titulo} (disponíveis: {livro.quantidadeDisponivel})
              </option>
            ))}
          </select>
        </label>

        <label>
          Devolução prevista
          <input type="date" value={dataPrevista} onChange={(e) => setDataPrevista(e.target.value)} />
        </label>

        <div className="botoes">
          <button type="submit" disabled={salvando}>{salvando ? 'Registrando...' : 'Registrar'}</button>
        </div>
      </form>

      <div className="filtro">
        <label>
          Mostrar:
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todos</option>
            <option value="ativo">Ativos</option>
            <option value="devolvido">Devolvidos</option>
          </select>
        </label>
      </div>

      {carregando && <Mensagem tipo="info" texto="Carregando empréstimos..." />}

      {!carregando && emprestimos.length === 0 && <Mensagem tipo="info" texto="Nenhum empréstimo encontrado." />}

      {!carregando && emprestimos.length > 0 && (
        <TabelaEmprestimos emprestimos={emprestimos} mostrarUsuario onDevolver={devolver} />
      )}
    </div>
  );
}

export default Emprestimos;
