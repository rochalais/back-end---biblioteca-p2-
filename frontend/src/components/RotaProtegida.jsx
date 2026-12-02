import { Navigate } from 'react-router-dom';
import Mensagem from './Mensagem.jsx';

// Só mostra a página se tiver alguém logado. Com somenteAdmin, também exige perfil admin.
// (isso é só na tela: quem realmente bloqueia é o back-end)
function RotaProtegida({ usuario, somenteAdmin, children }) {
  if (!usuario) {
    return <Navigate to="/login" />;
  }

  if (somenteAdmin && usuario.perfil !== 'admin') {
    return <Mensagem tipo="erro" texto="Acesso não autorizado: esta página é só para administradores." />;
  }

  return children;
}

export default RotaProtegida;
