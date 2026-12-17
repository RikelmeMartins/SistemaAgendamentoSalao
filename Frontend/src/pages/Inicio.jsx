import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

function Inicio() {
    const location = useLocation()

    useEffect(() => {
        if (location.hash === '#agendar') {
            document.getElementById('agendar')?.scrollIntoView()
        }
    }, [location])

    return (
        <>
            <section className="destaque">
                <div className="destaque-texto">
                    <h1>
                        Beleza em cada <em>detalhe.</em>
                    </h1>
                    <p>Um tempo só para você, com carinho e cuidado da ponta dos dedos aos pés.</p>
                    <Link to="/#agendar" className="botao">
                        Quero agendar <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                </div>
                <div className="destaque-foto"></div>
            </section>

            <section id="agendar" className="agendar">
                <h2>Reserve seu horário</h2>
                <p className="texto-suave">Escolha o serviço, o dia e a hora. Não precisa criar conta.</p>
            </section>
        </>
    )
}

export default Inicio