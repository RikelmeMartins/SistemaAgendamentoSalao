import { Route, Routes } from 'react-router-dom'
import Cabecalho from './components/Cabecalho.jsx'
import Rodape from './components/Rodape.jsx'
import RotaProtegida from './components/RotaProtegida.jsx'
import Entrar from './pages/Entrar.jsx'
import Inicio from './pages/Inicio.jsx'
import MeuAgendamento from './pages/MeuAgendamento.jsx'
import NaoEncontrada from './pages/NaoEncontrada.jsx'
import Painel from './pages/Painel.jsx'

function App() {
    return (
        <>
            <Cabecalho />
            <main className="largura conteudo">
                <Routes>
                    <Route path="/" element={<Inicio />} />
                    <Route path="/agendamento/:token" element={<MeuAgendamento />} />
                    <Route path="/entrar" element={<Entrar />} />
                    <Route element={<RotaProtegida />}>
                        <Route path="/painel" element={<Painel />} />
                    </Route>
                    <Route path="*" element={<NaoEncontrada />} />
                </Routes>
            </main>
            <Rodape />
        </>
    )
}

export default App