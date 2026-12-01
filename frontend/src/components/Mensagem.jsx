// aviso na tela; tipo pode ser "erro", "sucesso" ou "info"
function Mensagem({ tipo, texto }) {
  if (!texto) {
    return null;
  }

  return <p className={'mensagem ' + tipo}>{texto}</p>;
}

export default Mensagem;
