// AAAA-MM-DD -> DD/MM/AAAA
function formatarData(data) {
  if (!data) {
    return '-';
  }
  return data.split('-').reverse().join('/');
}

// tabela usada na tela de empréstimos (admin) e em meus empréstimos
// mostrarUsuario: mostra a coluna com o nome de quem pegou o livro
// onDevolver: se for passado, mostra o botão de devolução nos empréstimos ativos
function TabelaEmprestimos({ emprestimos, mostrarUsuario, onDevolver }) {
  return (
    <table className="tabela">
      <thead>
        <tr>
          <th>Livro</th>
          {mostrarUsuario && <th>Usuário</th>}
          <th>Empréstimo</th>
          <th>Devolução prevista</th>
          <th>Devolvido em</th>
          <th>Situação</th>
          {onDevolver && <th>Ações</th>}
        </tr>
      </thead>
      <tbody>
        {emprestimos.map((emprestimo) => (
          <tr key={emprestimo.id}>
            <td>{emprestimo.livro.titulo}</td>
            {mostrarUsuario && <td>{emprestimo.usuario.nome}</td>}
            <td>{formatarData(emprestimo.dataEmprestimo)}</td>
            <td>{formatarData(emprestimo.dataPrevista)}</td>
            <td>{formatarData(emprestimo.dataDevolucao)}</td>
            <td>
              {emprestimo.status === 'ativo'
                ? <span className="etiqueta verde">Ativo</span>
                : <span className="etiqueta cinza">Devolvido</span>}
            </td>
            {onDevolver && (
              <td>
                {emprestimo.status === 'ativo' && (
                  <button onClick={() => onDevolver(emprestimo)}>Registrar devolução</button>
                )}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default TabelaEmprestimos;
