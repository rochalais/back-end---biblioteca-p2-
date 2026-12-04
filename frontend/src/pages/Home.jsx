import Cartao from '../components/Cartao.jsx';

function Home({ usuario }) {
  const admin = usuario.perfil === 'admin';

  return (
    <div>
      <h1>Olá, {usuario.nome}!</h1>
      <p>
        Você entrou como <strong>{admin ? 'administrador' : 'usuário comum'}</strong>.
        Estas são as funções disponíveis para o seu perfil:
      </p>

      <div className="cartoes">
        <Cartao titulo="Catálogo" descricao="Consultar e pesquisar livros e ver a disponibilidade." link="/livros" />
        <Cartao titulo="Meus empréstimos" descricao="Ver os livros que você pegou e o histórico." link="/meus-emprestimos" />

        {admin && (
          <>
            <Cartao titulo="Administrar livros" descricao="Cadastrar, editar e excluir livros." link="/admin/livros" />
            <Cartao titulo="Administrar usuários" descricao="Cadastrar, editar e desativar usuários." link="/admin/usuarios" />
            <Cartao titulo="Empréstimos" descricao="Registrar empréstimos e devoluções." link="/emprestimos" />
          </>
        )}
      </div>
    </div>
  );
}

export default Home;
