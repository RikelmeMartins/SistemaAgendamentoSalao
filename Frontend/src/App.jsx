import { Route, Routes } from 'react-router-dom'
import Cabecalho from './components/Cabecalho.jsx'
import Rodape from './components/Rodape.jsx'
import Inicio from './pages/Inicio.jsx'
import NaoEncontrada from './pages/NaoEncontrada.jsx'

function App() {
  return (
    <>
      <Cabecalho />
      <main className="largura conteudo">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Routes>
      </main>
      <Rodape />
    </>
  )
}

export default App