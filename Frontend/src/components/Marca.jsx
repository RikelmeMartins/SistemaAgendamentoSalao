import { Link } from 'react-router-dom'

function Marca() {
    return (
        <Link to="/" className="marca">
            <svg className="marca-icone" viewBox="0 0 48 48" aria-hidden="true">
                <text x="22" y="38" textAnchor="middle">
                    ȷk
                </text>
                <path d="M16.5 4c2.2 3.3 3.3 4.8 3.3 6.4a3.3 3.3 0 0 1-6.6 0c0-1.6 1.1-3.1 3.3-6.4z" />
            </svg>
            <span>
                <span className="marca-nome">Espaço de Beleza JK</span>
                <span className="marca-detalhe">Nails Design</span>
            </span>
        </Link>
    )
}

export default Marca