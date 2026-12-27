import { useEffect, useState } from 'react'
import { ArrowRight, Heart, Sparkles } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { api, mensagemDeErro } from '../api.js'
import Confirmacao from '../components/Confirmacao.jsx'
import EscolhaHorario from '../components/EscolhaHorario.jsx'
import FormularioAgendamento from '../components/FormularioAgendamento.jsx'
import ListaServicos from '../components/ListaServicos.jsx'
import { paraIso } from '../datas.js'

function Inicio() {
    const location = useLocation()
    const [servicos, setServicos] = useState(null)
    const [erro, setErro] = useState('')
    const [tentativa, setTentativa] = useState(0)
    const [servico, setServico] = useState(null)
    const [data, setData] = useState(() => paraIso(new Date()))
    const [horario, setHorario] = useState('')
    const [recarga, setRecarga] = useState(0)
    const [confirmado, setConfirmado] = useState(null)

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

    function escolherServico(novo) {
        setServico(novo)
        setHorario('')
    }

    function escolherData(nova) {
        setData(nova)
        setHorario('')
    }

    function horarioOcupado() {
        setHorario('')
        setRecarga((r) => r + 1)
    }

    return (
        <>
            <section className="destaque">
                <div className="destaque-texto">
                    <p className="destaque-chamada">
                        <Sparkles size={16} aria-hidden="true" /> Seu momento de autocuidado
                    </p>
                    <h1>
                        Beleza em cada <em>detalhe.</em>
                    </h1>
                    <p>Um tempo só para você, com carinho e cuidado da ponta dos dedos aos pés.</p>
                    <Link to="/#agendar" className="botao">
                        Quero agendar <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                </div>
                <figure className="destaque-foto">
                    <img
                        src="/destaque.jpg"
                        alt="Profissional do Espaço de Beleza JK sorrindo, de luvas, pronta para o atendimento"
                        width="800"
                        height="1030"
                    />
                    <figcaption className="destaque-selo">
                        <Heart size={16} aria-hidden="true" /> Atendimento individual e exclusivo
                    </figcaption>
                </figure>
            </section>

            <section id="agendar" className="agendar">
                <h2>Reserve seu horário</h2>
                <p className="texto-suave">Escolha o serviço, o dia e a hora. Não precisa criar conta.</p>

                {confirmado ? (
                    <Confirmacao agendamento={confirmado} />
                ) : (
                    <>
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
                                <ListaServicos servicos={servicos} selecionado={servico} onSelecionar={escolherServico} />
                            )}
                        </div>

                        {servico && (
                            <div className="cartao">
                                <h3>Escolha o dia e o horário</h3>
                                <EscolhaHorario
                                    servico={servico}
                                    data={data}
                                    onData={escolherData}
                                    horario={horario}
                                    onHorario={setHorario}
                                    recarga={recarga}
                                />
                            </div>
                        )}

                        {servico && (
                            <div className="cartao">
                                <h3>Seus dados</h3>
                                <FormularioAgendamento
                                    servico={servico}
                                    data={data}
                                    horario={horario}
                                    onConfirmado={setConfirmado}
                                    onConflito={horarioOcupado}
                                />
                            </div>
                        )}
                    </>
                )}
            </section>
        </>
    )
}

export default Inicio