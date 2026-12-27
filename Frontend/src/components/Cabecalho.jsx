import { Link } from 'react-router-dom'
import Marca from './Marca.jsx'

function Cabecalho() {
    return (
        <header className="cabecalho">
            <div className="largura">
                <Marca />
                <Link to="/#agendar" className="botao">Agendar</Link>
            </div>
        </header>
    )
}

export default Cabecalho