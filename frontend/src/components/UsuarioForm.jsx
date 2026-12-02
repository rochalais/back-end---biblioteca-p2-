import { useEffect, useState } from 'react';
import Mensagem from './Mensagem.jsx';

const usuarioVazio = { nome: '', email: '', senha: '', perfil: 'usuario' };

// formulário de cadastro e edição de usuário
// na edição a senha é opcional (em branco = continua a mesma)
function UsuarioForm({ usuario, onSalvar, onCancelar, salvando }) {
  const [dados, setDados] = useState(usuarioVazio);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (usuario) {
      setDados({ nome: usuario.nome, email: usuario.email, senha: '', perfil: usuario.perfil });
    } else {
      setDados(usuarioVazio);
    }
    setErro('');
  }, [usuario]);

  function alterarCampo(evento) {
    setDados({ ...dados, [evento.target.name]: evento.target.value });
  }

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');

    if (!dados.nome.trim() || !dados.email.trim()) {
      setErro('Preencha o nome e o e-mail.');
      return;
    }

    if (!usuario && !dados.senha) {
      setErro('Informe uma senha para o novo usuário.');
      return;
    }

    if (dados.senha && dados.senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    const envio = { nome: dados.nome, email: dados.email, perfil: dados.perfil };

    if (dados.senha) {
      envio.senha = dados.senha;
    }

    const deuCerto = await onSalvar(envio);

    if (deuCerto && !usuario) {
      setDados(usuarioVazio);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <h2>{usuario ? 'Editar usuário' : 'Cadastrar usuário'}</h2>

      <Mensagem tipo="erro" texto={erro} />

      <label>
        Nome
        <input name="nome" value={dados.nome} onChange={alterarCampo} />
      </label>

      <label>
        E-mail
        <input name="email" type="email" value={dados.email} onChange={alterarCampo} />
      </label>

      <label>
        Senha {usuario && <small>(deixe em branco para não trocar)</small>}
        <input name="senha" type="password" value={dados.senha} onChange={alterarCampo} />
      </label>

      <label>
        Perfil
        <select name="perfil" value={dados.perfil} onChange={alterarCampo}>
          <option value="usuario">Usuário comum</option>
          <option value="admin">Administrador</option>
        </select>
      </label>

      <div className="botoes">
        <button type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
        {usuario && <button type="button" className="secundario" onClick={onCancelar}>Cancelar</button>}
      </div>
    </form>
  );
}

export default UsuarioForm;
