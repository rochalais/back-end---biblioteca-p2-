const URL_API = 'http://localhost:8081';

// Faz a requisição para a API mandando o token (se tiver) e devolve o JSON da resposta.
// Se a API responder com erro, lança um Error com a mensagem que veio no campo "erro".
export async function api(caminho, metodo = 'GET', corpo) {
  const token = localStorage.getItem('token');
  const cabecalhos = { 'Content-Type': 'application/json' };

  if (token) {
    cabecalhos.Authorization = 'Bearer ' + token;
  }

  let resposta;

  try {
    resposta = await fetch(URL_API + caminho, {
      method: metodo,
      headers: cabecalhos,
      body: corpo ? JSON.stringify(corpo) : undefined
    });
  } catch {
    throw new Error('Não foi possível conectar com o servidor. Verifique se a API está rodando.');
  }

  // token vencido, inválido ou conta desativada: limpa a sessão e volta para o login
  if (resposta.status === 401 && token) {
    sair();
    window.location.href = '/login?expirou=1';
    throw new Error('Sua sessão expirou.');
  }

  // 204 = deu certo mas não tem corpo (ex.: exclusão)
  if (resposta.status === 204) {
    return null;
  }

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw new Error(dados.erro || 'Erro inesperado (código ' + resposta.status + ')');
  }

  return dados;
}

export function salvarSessao(token, usuario) {
  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(usuario));
}

export function pegarUsuario() {
  const usuario = localStorage.getItem('usuario');
  return usuario ? JSON.parse(usuario) : null;
}

export function sair() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
}
