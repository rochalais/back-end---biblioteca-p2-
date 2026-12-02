import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Mensagem from '../components/Mensagem.jsx';
import { api, salvarSessao } from '../services/api.js';

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [parametros] = useSearchParams();
  const navigate = useNavigate();

  async function entrar(evento) {
    evento.preventDefault();
    setErro('');

    if (!email.trim() || !senha) {
      setErro('Preencha o e-mail e a senha.');
      return;
    }

    setCarregando(true);

    try {
      const dados = await api('/auth/login', 'POST', { email, senha });
      salvarSessao(dados.token, dados.usuario);
      onLogin(dados.usuario);
      navigate('/');
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="caixa-login">
      <h1>Biblioteca</h1>
      <p>Entre com seu e-mail e senha.</p>

      {parametros.get('expirou') && !erro && (
        <Mensagem tipo="info" texto="Sua sessão expirou ou foi encerrada. Faça login novamente." />
      )}
      <Mensagem tipo="erro" texto={erro} />

      <form className="formulario" onSubmit={entrar}>
        <label>
          E-mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>

        <label>
          Senha
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} />
        </label>

        <button type="submit" disabled={carregando}>
          {carregando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}

export default Login;
