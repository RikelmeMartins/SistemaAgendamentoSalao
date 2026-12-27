import { Link } from 'react-router-dom'

function NaoEncontrada() {
    return (
        <>
            <h1>Página não encontrada</h1>
            <p className="texto-suave">
                O endereço pode estar errado. <Link to="/">Voltar para o início</Link>
            </p>
        </>
    )
}

export default NaoEncontrada