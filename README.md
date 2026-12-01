# Sistema Web de Gerenciamento de Biblioteca

Projeto 2 da disciplina de Programação Web Back-End (UTFPR).

## Integrantes

* Arthur Henrique Caron
* Laís Joana Marcondes da Rocha
* Nicole Gimenez Machado
* Sarah Alves de Oliveira

## Descrição

Aplicação web para gerenciar o acervo de uma biblioteca, os usuários e os empréstimos. O back-end é uma API REST feita com Node.js e Express, e o front-end é feito em React e consome essa API.

O sistema tem login com JWT e dois perfis:

| Funcionalidade | Administrador | Usuário comum |
| --- | --- | --- |
| Entrar e sair do sistema | Sim | Sim |
| Consultar e pesquisar livros | Sim | Sim |
| Cadastrar, editar e excluir livros | Sim | Não |
| Cadastrar e administrar usuários | Sim | Não |
| Registrar empréstimos e devoluções | Sim | Não |
| Consultar todos os empréstimos | Sim | Não |
| Consultar os próprios empréstimos | Sim | Sim |

As permissões são conferidas no back-end em todas as rotas. Esconder os botões no React é só para a tela ficar mais clara.

## Funcionalidades implementadas

* Login com e-mail e senha, gerando um token JWT
* Bloqueio de rotas sem token (401) e de ações de administrador para usuário comum (403)
* Listagem, pesquisa por título e/ou autor, detalhes, cadastro, edição e exclusão de livros
* Exibição da disponibilidade de exemplares
* Listagem, cadastro, edição e desativação de usuários
* Registro de empréstimo com data do empréstimo e data prevista de devolução
* Registro de devolução, atualizando a disponibilidade do livro
* Consulta de empréstimos ativos e devolvidos (administrador) e dos próprios empréstimos (usuário)
* Documentação da API com Swagger
* Coleção do Postman com os testes da API

## Tecnologias e versões

**Back-end:** Node.js 22 ou superior, Express 5, Sequelize 6, PostgreSQL, bcryptjs 3, jsonwebtoken 9, swagger-ui-express 5 e cors 2.

**Front-end:** React 19, React Router 7 e Vite 8.

**Testes:** Postman.

## Estrutura de pastas

```text
backend/
  config/         conexão com o banco (Sequelize)
  models/         livro, usuario e emprestimo
  controllers/    regras de negócio de cada rota
  routes/         rotas da API
  middlewares/    autenticação (JWT) e verificação de perfil
  app.js          configuração do Express
  seed.js         cria as tabelas e os dados de teste
  swagger.json    documentação da API
frontend/
  src/components/ componentes reutilizáveis (menu, formulários, tabelas...)
  src/pages/      telas do sistema
  src/services/   api.js: chamadas para a API e sessão do usuário
  src/App.jsx     rotas do React Router
postman/          coleção de testes da API
```

Fluxo: navegador → React → requisição HTTP → API Express → validação e autorização → PostgreSQL → resposta JSON → atualização da tela.

## Pré-requisitos

* Node.js 22 ou superior (precisa da opção `--env-file`, que já vem no Node)
* PostgreSQL instalado e rodando
* Postman (para rodar os testes da API)

## Como preparar o banco de dados

1. No pgAdmin (ou no psql), crie um banco vazio chamado `biblioteca`:

   ```sql
   CREATE DATABASE biblioteca;
   ```

2. Na pasta `backend`, copie o arquivo `.env.example` com o nome `.env` e preencha com os dados do seu PostgreSQL:

   | Variável | Para que serve |
   | --- | --- |
   | DB_NOME | nome do banco (biblioteca) |
   | DB_USUARIO | usuário do PostgreSQL (normalmente postgres) |
   | DB_SENHA | senha do PostgreSQL |
   | DB_HOST | endereço do banco (localhost) |
   | DB_PORTA | porta do banco (5432) |
   | JWT_SECRET | texto usado para assinar os tokens; troque por qualquer texto grande |

   O `.env` não vai para o GitHub (está no `.gitignore`), assim nenhuma senha fica no código.

3. Instale as dependências e rode o seed, que cria as tabelas e os dados de teste:

   ```bash
   cd backend
   npm install
   npm run seed
   ```

   O seed apaga e recria as tabelas. Pode rodar de novo sempre que quiser voltar o banco para o estado inicial.

## Como executar

Abra dois terminais.

**Back-end** (porta 8081):

```bash
cd backend
npm start
```

**Front-end** (porta 5173):

```bash
cd frontend
npm install
npm run dev
```

Depois acesse:

* Sistema (React): http://localhost:5173
* API: http://localhost:8081
* Documentação Swagger: http://localhost:8081/api-docs

O front-end precisa rodar na porta 5173, porque a API só aceita chamadas dessa origem (CORS).

## Contas de teste

Criadas pelo `npm run seed` (dados fictícios):

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Administrador | admin@biblioteca.test | admin123 |
| Usuário comum | usuario@biblioteca.test | usuario123 |
| Usuário comum | joao@biblioteca.test | usuario123 |

O seed também cadastra 5 livros. "Vidas Secas" e "A Hora da Estrela" têm só 1 exemplar e servem para testar o empréstimo sem exemplar disponível.

## Endpoints

| Método | Rota | Acesso |
| --- | --- | --- |
| POST | /auth/login | Público |
| GET | /livros (filtros opcionais ?titulo= e ?autor=) | Usuário logado |
| GET | /livros/:id | Usuário logado |
| POST | /livros | Administrador |
| PUT | /livros/:id | Administrador |
| DELETE | /livros/:id | Administrador |
| GET | /usuarios | Administrador |
| POST | /usuarios | Administrador |
| PUT | /usuarios/:id | Administrador |
| GET | /emprestimos (filtro opcional ?status=ativo ou devolvido) | Administrador |
| GET | /emprestimos/meus | Usuário logado |
| POST | /emprestimos | Administrador |
| PATCH | /emprestimos/:id/devolucao | Administrador |

As rotas protegidas recebem o token no cabeçalho `Authorization: Bearer <token>`. Os erros seguem sempre o mesmo formato, sem mostrar detalhes internos:

```json
{ "erro": "Livro indisponível para empréstimo", "codigo": "LIVRO_INDISPONIVEL" }
```

Códigos HTTP usados: 200, 201, 204, 400 (dados inválidos), 401 (sem token, token inválido ou expirado), 403 (sem permissão), 404 (não encontrado), 409 (conflito, por exemplo livro sem exemplar ou ISBN repetido) e 500.

## Como executar os testes

1. Rode `npm run seed` e suba o back-end com `npm start`.
2. No Postman, importe o arquivo `postman/biblioteca.postman_collection.json`.
3. Clique na coleção e use **Run** para rodar todas as requisições na ordem das pastas.

As requisições de login salvam os tokens nas variáveis da coleção, então as outras já usam o token certo. A coleção cobre: login válido e inválido, rota sem token, usuário comum tentando ação de administrador, cadastro e pesquisa de livros, cadastro com dados inválidos, empréstimo com e sem exemplar, devolução e disponibilidade, devolução repetida, consulta aos próprios empréstimos e exclusão de livro com empréstimos.

Também dá para testar pelo Swagger: faça o login em `POST /auth/login`, copie o token, clique em **Authorize** e cole o token.

## Decisões técnicas

### Persistência: PostgreSQL com Sequelize

Os dados são relacionais (empréstimo liga um usuário a um livro) e o empréstimo precisa de transação para não deixar a disponibilidade errada. Por isso usamos PostgreSQL com o Sequelize, que já tínhamos usado no Projeto 1. As tabelas são criadas pelo `sync()` do Sequelize.

### Autenticação, expiração e logout

* As senhas são guardadas com hash (bcryptjs) e a API nunca devolve o hash.
* O login devolve um token JWT com o id e o perfil do usuário, válido por 2 horas.
* A cada requisição o middleware `autenticar` confere o token e busca o usuário no banco. O perfil usado é sempre o do banco, não o que o cliente manda. Assim, se o administrador desativar uma conta ou mudar o perfil, isso vale na próxima requisição, mesmo com um token antigo ainda dentro do prazo. Essa é a forma de revogar o acesso.
* O JWT é stateless, então o logout acontece no front-end: o botão Sair apaga o token do navegador. O token em si continua válido até expirar, mas sai do navegador.
* Quando a API responde 401 (token expirado, inválido ou conta desativada), o React apaga a sessão e volta para o login com o aviso de sessão expirada.
* Não existe cadastro público: só o administrador cadastra usuários, então não tem como alguém se cadastrar como administrador.

### Onde o token fica guardado no navegador

O token fica no `localStorage`. É a forma mais simples e funciona bem com o cabeçalho `Authorization`. O risco é que, se a página tiver uma falha de XSS, um script malicioso poderia ler o token. Para diminuir esse risco, o React escapa todo texto exibido na tela (não usamos `dangerouslySetInnerHTML`), o token expira em 2 horas e o back-end confere o usuário no banco a cada requisição. Um cookie `httpOnly` seria mais seguro contra XSS, mas exigiria tratar CSRF e configurar cookies entre portas diferentes, o que deixaria o projeto mais complexo.

### Exclusão de livros

Livro que já teve algum empréstimo não pode ser excluído: a API responde 409. Isso é garantido pela chave estrangeira do banco (`onDelete: NO ACTION`), então o histórico de empréstimos nunca é apagado. Livro que nunca foi emprestado é excluído normalmente.

### Consistência dos empréstimos (dois pedidos ao mesmo tempo)

O empréstimo é feito dentro de uma transação do Sequelize. Primeiro a linha do livro é lida com trava (`SELECT ... FOR UPDATE`). Se outra requisição tentar emprestar o mesmo livro ao mesmo tempo, ela fica esperando a primeira terminar e só então lê a quantidade, já atualizada. Dentro da mesma transação a API confere se tem exemplar, diminui a quantidade disponível e cria o empréstimo. Se algo der errado, nada é gravado.

Testamos mandando três pedidos ao mesmo tempo para um livro com 1 exemplar: um foi aceito (201) e os outros dois receberam 409.

A devolução usa a mesma ideia: trava o empréstimo, confere se ainda está ativo (evita devolução duplicada) e devolve o exemplar na mesma transação.

A quantidade disponível nunca é enviada pelo cliente. Ela é calculada pelo servidor no cadastro (igual ao total), na edição (total menos os exemplares emprestados) e nos empréstimos e devoluções.

## Bibliotecas adicionais

| Biblioteca | Para que usamos |
| --- | --- |
| bcryptjs | gerar e conferir o hash das senhas. É feita só em JavaScript, então instala sem precisar compilar nada no Windows. |
| jsonwebtoken | gerar e validar o token JWT do login. |
| swagger-ui-express | mostrar a documentação do `swagger.json` no endereço /api-docs. |
| cors | liberar o front-end (porta 5173) para chamar a API (porta 8081). |
| pg | driver do PostgreSQL usado pelo Sequelize. |
| Vite | criar e rodar o projeto React. |

## Limitações conhecidas

* O logout não invalida o token no servidor, só apaga do navegador. O token continua válido até expirar (2 horas), a não ser que a conta seja desativada.
* A edição de um livro não usa a trava de linha. Se o administrador editar a quantidade total no mesmo instante em que um empréstimo desse livro for registrado, a disponibilidade pode ficar com um exemplar a mais ou a menos. O empréstimo e a devolução não têm esse problema.
* Usuários não são excluídos, só desativados, para manter o histórico de empréstimos.
* Não há paginação nem indicação de empréstimos atrasados (eram funcionalidades opcionais).
* A interface foi feita para navegador de computador.
