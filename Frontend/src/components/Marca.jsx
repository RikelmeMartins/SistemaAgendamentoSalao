import { Link } from 'react-router-dom'

function Marca() {
    return (
        <Link to="/" className="marca">
            <span className="marca-simbolo" aria-hidden="true">JK</span>
            <span>
                <span className="marca-nome">Espaço Beleza JK</span>
                <span className="marca-detalhe">Nail studio</span>
            </span>
        </Link>
    )
}

export default Marca