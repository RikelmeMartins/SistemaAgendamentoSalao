import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { api, mensagemDeErro } from '../api.js'
import ListaServicos from '../components/ListaServicos.jsx'

function Inicio() {
    const location = useLocation()
    const [servicos, setServicos] = useState(null)
    const [erro, setErro] = useState('')
    const [tentativa, setTentativa] = useState(0)
    const [servico, setServico] = useState(null)

    useEffect(() => {
        if (location.hash === '#agendar') {
            document.getElementById('agendar')?.scrollIntoView()
        }
    }, [location])

    useEffect(() => {
        let ativo = true
        api
            .get('/servicos')
            .then((resposta) => {
                if (ativo) setServicos(resposta.data)
            })
            .catch((e) => {
                if (ativo) setErro(mensagemDeErro(e))
            })
        return () => {
            ativo = false
        }
    }, [tentativa])

    function tentarDeNovo() {
        setErro('')
        setServicos(null)
        setTentativa((t) => t + 1)
    }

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

                <div className="cartao">
                    <h3>Escolha um serviço</h3>

                    {erro && (
                        <div className="aviso aviso-erro" role="alert">
                            <p>{erro}</p>
                            <button type="button" className="botao-link" onClick={tentarDeNovo}>
                                Tentar de novo
                            </button>
                        </div>
                    )}
                    {!erro && servicos === null && <p className="aviso">Carregando serviços…</p>}
                    {servicos && (
                        <ListaServicos servicos={servicos} selecionado={servico} onSelecionar={setServico} />
                    )}
                </div>
            </section>
        </>
    )
}

export default Inicio