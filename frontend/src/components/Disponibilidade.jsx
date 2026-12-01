// mostra quantos exemplares do livro estão disponíveis
function Disponibilidade({ livro }) {
  if (livro.quantidadeDisponivel === 0) {
    return <span className="etiqueta vermelha">Indisponível</span>;
  }

  return (
    <span className="etiqueta verde">
      {livro.quantidadeDisponivel} de {livro.quantidadeTotal} disponíveis
    </span>
  );
}

export default Disponibilidade;
