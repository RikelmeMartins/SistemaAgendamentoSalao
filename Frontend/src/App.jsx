import { Route, Routes } from 'react-router-dom'
import Agenda from './components/Agenda.jsx'
import Bloqueios from './components/Bloqueios.jsx'
import Cabecalho from './components/Cabecalho.jsx'
import Expediente from './components/Expediente.jsx'
import Relatorio from './components/Relatorio.jsx'
import Rodape from './components/Rodape.jsx'
import RotaProtegida from './components/RotaProtegida.jsx'
import ServicosAdmin from './components/ServicosAdmin.jsx'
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
                        <Route path="/painel" element={<Painel />}>
                            <Route index element={<Agenda />} />
                            <Route path="servicos" element={<ServicosAdmin />} />
                            <Route path="expediente" element={<Expediente />} />
                            <Route path="folgas" element={<Bloqueios />} />
                            <Route path="relatorio" element={<Relatorio />} />
                        </Route>
                    </Route>
                    <Route path="*" element={<NaoEncontrada />} />
                </Routes>
            </main>
            <Rodape />
        </>
    )
}

export default App