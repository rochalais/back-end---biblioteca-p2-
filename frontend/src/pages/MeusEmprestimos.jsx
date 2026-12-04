import { useEffect, useState } from 'react';
import Mensagem from '../components/Mensagem.jsx';
import TabelaEmprestimos from '../components/TabelaEmprestimos.jsx';
import { api } from '../services/api.js';

function MeusEmprestimos() {
  const [emprestimos, setEmprestimos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    api('/emprestimos/meus')
      .then((dados) => setEmprestimos(dados))
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  return (
    <div>
      <h1>Meus empréstimos</h1>

      <Mensagem tipo="erro" texto={erro} />

      {carregando && <Mensagem tipo="info" texto="Carregando..." />}

      {!carregando && !erro && emprestimos.length === 0 && (
        <Mensagem tipo="info" texto="Você ainda não pegou nenhum livro." />
      )}

      {!carregando && emprestimos.length > 0 && <TabelaEmprestimos emprestimos={emprestimos} />}
    </div>
  );
}

export default MeusEmprestimos;
