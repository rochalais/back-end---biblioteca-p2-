import { useEffect, useState } from 'react';
import Mensagem from '../components/Mensagem.jsx';
import UsuarioForm from '../components/UsuarioForm.jsx';
import { api } from '../services/api.js';

function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });

  async function carregarUsuarios() {
    try {
      const dados = await api('/usuarios');
      setUsuarios(dados);
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message });
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarUsuarios();
  }, []);

  async function salvar(dados) {
    setSalvando(true);
    setMensagem({ tipo: '', texto: '' });

    try {
      if (usuarioEditando) {
        await api('/usuarios/' + usuarioEditando.id, 'PUT', dados);
        setMensagem({ tipo: 'sucesso', texto: 'Usuário atualizado.' });
        setUsuarioEditando(null);
      } else {
        await api('/usuarios', 'POST', dados);
        setMensagem({ tipo: 'sucesso', texto: 'Usuário cadastrado.' });
      }
      await carregarUsuarios();
      return true;
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message });
      return false;
    } finally {
      setSalvando(false);
    }
  }

  function editar(usuario) {
    setUsuarioEditando(usuario);
    window.scrollTo(0, 0);
  }

  // desativa ou reativa a conta (usuário desativado não consegue mais entrar)
  async function alterarSituacao(usuario) {
    const acao = usuario.ativo ? 'Desativar' : 'Reativar';

    if (!window.confirm(acao + ' a conta de ' + usuario.nome + '?')) {
      return;
    }

    try {
      await api('/usuarios/' + usuario.id, 'PUT', {
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
        ativo: !usuario.ativo
      });
      setMensagem({ tipo: 'sucesso', texto: usuario.ativo ? 'Conta desativada.' : 'Conta reativada.' });
      await carregarUsuarios();
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message });
    }
  }

  return (
    <div>
      <h1>Administração de usuários</h1>

      <Mensagem tipo={mensagem.tipo} texto={mensagem.texto} />

      <UsuarioForm
        usuario={usuarioEditando}
        onSalvar={salvar}
        onCancelar={() => setUsuarioEditando(null)}
        salvando={salvando}
      />

      {carregando && <Mensagem tipo="info" texto="Carregando usuários..." />}

      {!carregando && (
        <table className="tabela">
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Perfil</th>
              <th>Situação</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.id}>
                <td>{usuario.nome}</td>
                <td>{usuario.email}</td>
                <td>{usuario.perfil === 'admin' ? 'Administrador' : 'Usuário comum'}</td>
                <td>
                  {usuario.ativo
                    ? <span className="etiqueta verde">Ativo</span>
                    : <span className="etiqueta cinza">Desativado</span>}
                </td>
                <td className="acoes">
                  <button className="secundario" onClick={() => editar(usuario)}>Editar</button>
                  <button className={usuario.ativo ? 'perigo' : 'secundario'} onClick={() => alterarSituacao(usuario)}>
                    {usuario.ativo ? 'Desativar' : 'Reativar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminUsuarios;
