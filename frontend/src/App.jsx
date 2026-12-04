import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Menu from './components/Menu.jsx';
import RotaProtegida from './components/RotaProtegida.jsx';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import Catalogo from './pages/Catalogo.jsx';
import DetalhesLivro from './pages/DetalhesLivro.jsx';
import AdminLivros from './pages/AdminLivros.jsx';
import AdminUsuarios from './pages/AdminUsuarios.jsx';
import Emprestimos from './pages/Emprestimos.jsx';
import MeusEmprestimos from './pages/MeusEmprestimos.jsx';
import { pegarUsuario, sair } from './services/api.js';

function App() {
  // usuário logado (fica salvo no localStorage para não perder ao atualizar a página)
  const [usuario, setUsuario] = useState(pegarUsuario());

  function fazerLogout() {
    sair();
    setUsuario(null);
  }

  return (
    <>
      {usuario && <Menu usuario={usuario} onSair={fazerLogout} />}

      <main className="conteudo">
        <Routes>
          <Route path="/login" element={usuario ? <Navigate to="/" /> : <Login onLogin={setUsuario} />} />

          <Route path="/" element={<RotaProtegida usuario={usuario}><Home usuario={usuario} /></RotaProtegida>} />
          <Route path="/livros" element={<RotaProtegida usuario={usuario}><Catalogo /></RotaProtegida>} />
          <Route path="/livros/:id" element={<RotaProtegida usuario={usuario}><DetalhesLivro /></RotaProtegida>} />
          <Route path="/meus-emprestimos" element={<RotaProtegida usuario={usuario}><MeusEmprestimos /></RotaProtegida>} />

          <Route path="/admin/livros" element={<RotaProtegida usuario={usuario} somenteAdmin><AdminLivros /></RotaProtegida>} />
          <Route path="/admin/usuarios" element={<RotaProtegida usuario={usuario} somenteAdmin><AdminUsuarios /></RotaProtegida>} />
          <Route path="/emprestimos" element={<RotaProtegida usuario={usuario} somenteAdmin><Emprestimos /></RotaProtegida>} />

          <Route path="*" element={<p>Página não encontrada.</p>} />
        </Routes>
      </main>
    </>
  );
}

export default App;
