import { Link } from 'react-router-dom';

// atalho da página inicial para uma funcionalidade
function Cartao({ titulo, descricao, link }) {
  return (
    <Link to={link} className="cartao">
      <strong>{titulo}</strong>
      <span>{descricao}</span>
    </Link>
  );
}

export default Cartao;
