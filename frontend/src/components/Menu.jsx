import { NavLink } from 'react-router-dom';

// barra de navegação: os links de administração só aparecem para o admin
function Menu({ usuario, onSair }) {
  return (
    <nav className="menu">
      <span className="menu-titulo">Biblioteca</span>

      <NavLink to="/" end>Início</NavLink>
      <NavLink to="/livros">Catálogo</NavLink>
      <NavLink to="/meus-emprestimos">Meus empréstimos</NavLink>

      {usuario.perfil === 'admin' && (
        <>
          <NavLink to="/admin/livros">Livros</NavLink>
          <NavLink to="/admin/usuarios">Usuários</NavLink>
          <NavLink to="/emprestimos">Empréstimos</NavLink>
        </>
      )}

      <span className="menu-usuario">
        {usuario.nome} ({usuario.perfil === 'admin' ? 'administrador' : 'usuário'})
      </span>
      <button className="botao-sair" onClick={onSair}>Sair</button>
    </nav>
  );
}

export default Menu;
