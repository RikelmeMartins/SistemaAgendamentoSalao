import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, mensagemDeErro } from '../api.js'
import Remarcar from '../components/Remarcar.jsx'
import Resumo from '../components/Resumo.jsx'

const SITUACOES = {
    AGENDADO: 'Confirmado',
    CONCLUIDO: 'Concluído',
    CANCELADO: 'Cancelado',
    FALTOU: 'Não compareceu',
}

const TRES_HORAS = 3 * 60 * 60 * 1000

function podeAlterar(agendamento) {
    const inicio = new Date(`${agendamento.data}T${agendamento.hora}`)
    return agendamento.status === 'AGENDADO' && inicio.getTime() - Date.now() >= TRES_HORAS
}

function MeuAgendamento() {
    const { token } = useParams()
    const [tentativa, setTentativa] = useState(0)
    const [resultado, setResultado] = useState({ chave: '', agendamento: null, erro: '', status: 0 })
    const [modo, setModo] = useState('')
    const [mensagem, setMensagem] = useState('')
    const [erro, setErro] = useState('')
    const [enviando, setEnviando] = useState(false)

    const chave = `${token}|${tentativa}`
    const carregando = resultado.chave !== chave
    const agendamento = carregando ? null : resultado.agendamento

    useEffect(() => {
        let ativo = true
        api
            .get(`/agendamentos/${token}`)
            .then((resposta) => {
                if (ativo) setResultado({ chave, agendamento: resposta.data, erro: '', status: 0 })
            })
            .catch((e) => {
                if (ativo) {
                    setResultado({
                        chave,
                        agendamento: null,
                        erro: mensagemDeErro(e),
                        status: e.response?.status ?? 0,
                    })
                }
            })
        return () => {
            ativo = false
        }
    }, [chave, token])

    function atualizar(novo, texto) {
        setResultado((r) => ({ ...r, agendamento: novo }))
        setModo('')
        setMensagem(texto)
        window.scrollTo({ top: 0 })
    }

    function abrir(novoModo) {
        setModo(novoModo)
        setMensagem('')
        setErro('')
    }

    async function cancelar() {
        setErro('')
        setEnviando(true)
        try {
            const resposta = await api.patch(`/agendamentos/${token}/cancelar`)
            atualizar(resposta.data, 'Seu agendamento foi cancelado.')
        } catch (e) {
            setErro(mensagemDeErro(e))
        } finally {
            setEnviando(false)
        }
    }

    const naoEncontrado = resultado.status === 400 || resultado.status === 404

    return (
        <section className="meu-agendamento">
            <h1>Meu agendamento</h1>

            {carregando && <p className="aviso">Carregando seu agendamento…</p>}

            {!carregando && naoEncontrado && (
                <div className="aviso aviso-erro" role="alert">
                    <p>Não encontramos este agendamento. Confira se o link está completo.</p>
                    <Link to="/#agendar" className="botao-link">
                        Fazer um novo agendamento
                    </Link>
                </div>
            )}

            {!carregando && resultado.erro && !naoEncontrado && (
                <div className="aviso aviso-erro" role="alert">
                    <p>{resultado.erro}</p>
                    <button type="button" className="botao-link" onClick={() => setTentativa((t) => t + 1)}>
                        Tentar de novo
                    </button>
                </div>
            )}

            {agendamento && (
                <div className="cartao">
                    <div className="agendamento-topo">
                        <h3>Olá, {agendamento.clienteNome.split(' ')[0]}!</h3>
                        <span className={`situacao situacao-${agendamento.status.toLowerCase()}`}>
                            {SITUACOES[agendamento.status]}
                        </span>
                    </div>

                    {mensagem && (
                        <p className="aviso aviso-sucesso" role="status">
                            {mensagem}
                        </p>
                    )}

                    <Resumo
                        servico={agendamento.servico}
                        data={agendamento.data}
                        horario={`${agendamento.hora} às ${agendamento.horaFim}`}
                        preco={agendamento.preco}
                    />

                    {modo === '' && podeAlterar(agendamento) && (
                        <div className="aviso">
                            <p>Precisa mudar? Você pode remarcar ou cancelar até 3 horas antes do horário.</p>
                            <div className="acoes">
                                <button type="button" className="botao" onClick={() => abrir('remarcar')}>
                                    Remarcar
                                </button>
                                <button
                                    type="button"
                                    className="botao botao-secundario"
                                    onClick={() => abrir('cancelar')}
                                >
                                    Cancelar agendamento
                                </button>
                            </div>
                        </div>
                    )}

                    {modo === '' && agendamento.status === 'AGENDADO' && !podeAlterar(agendamento) && (
                        <p className="aviso">
                            Faltam menos de 3 horas para o seu horário, então não dá mais para remarcar ou
                            cancelar por aqui. Se precisar, fale com o salão.
                        </p>
                    )}

                    {modo === '' && agendamento.status !== 'AGENDADO' && (
                        <Link to="/#agendar" className="botao">
                            Fazer um novo agendamento
                        </Link>
                    )}

                    {modo === 'cancelar' && (
                        <div className="aviso">
                            <p>
                                <strong>Quer mesmo cancelar?</strong> O horário fica livre para outra pessoa.
                            </p>
                            {erro && (
                                <p className="aviso-erro-texto" role="alert">
                                    {erro}
                                </p>
                            )}
                            <div className="acoes">
                                <button type="button" className="botao" onClick={cancelar} disabled={enviando}>
                                    {enviando ? 'Cancelando…' : 'Sim, cancelar'}
                                </button>
                                <button
                                    type="button"
                                    className="botao botao-secundario"
                                    onClick={() => abrir('')}
                                    disabled={enviando}
                                >
                                    Voltar
                                </button>
                            </div>
                        </div>
                    )}

                    {modo === 'remarcar' && (
                        <Remarcar
                            agendamento={agendamento}
                            onRemarcado={(novo) => atualizar(novo, 'Pronto! Seu horário foi remarcado.')}
                            onVoltar={() => abrir('')}
                        />
                    )}
                </div>
            )}
        </section>
    )
}

export default MeuAgendamento