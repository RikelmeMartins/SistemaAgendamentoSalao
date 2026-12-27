import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { api, mensagemDeErro } from '../api.js'
import { formatarDataLonga } from '../datas.js'
import { formatarPreco, formatarTelefone, linkDoWhatsApp } from '../formatos.js'

const SITUACOES = {
    AGENDADO: 'Agendado',
    CONCLUIDO: 'Concluído',
    CANCELADO: 'Cancelado',
    FALTOU: 'Faltou',
}

function comecou(atendimento) {
    return new Date(`${atendimento.data}T${atendimento.hora}`) <= new Date()
}

function mensagemPara(atendimento, jaComecou) {
    const saudacao = `Olá, ${atendimento.clienteNome.split(' ')[0]}! Aqui é do Espaço de Beleza JK.`
    if (jaComecou || atendimento.status !== 'AGENDADO') return saudacao
    return `${saudacao} Passando para lembrar do seu horário: ${atendimento.servico}, ${formatarDataLonga(atendimento.data)}, às ${atendimento.hora}.`
}

function CartaoAtendimento({ atendimento, onAtualizado }) {
    const [confirmando, setConfirmando] = useState(false)
    const [enviando, setEnviando] = useState(false)
    const [erro, setErro] = useState('')

    const { id, status } = atendimento
    const jaComecou = comecou(atendimento)
    const podeConcluir = jaComecou && (status === 'AGENDADO' || status === 'FALTOU')
    const podeMarcarFalta = jaComecou && (status === 'AGENDADO' || status === 'CONCLUIDO')
    const podeCancelar = status === 'AGENDADO'

    async function mudar(acao) {
        setErro('')
        setEnviando(true)
        try {
            const resposta = await api.patch(`/admin/agenda/${id}/${acao}`)
            setConfirmando(false)
            onAtualizado(resposta.data)
        } catch (e) {
            setErro(mensagemDeErro(e))
        } finally {
            setEnviando(false)
        }
    }

    return (
        <li className={`atendimento atendimento-${status.toLowerCase()}`}>
            <p className="atendimento-hora">
                <strong>{atendimento.hora}</strong>
                <span>até {atendimento.horaFim}</span>
            </p>

            <div className="atendimento-dados">
                <div className="atendimento-topo">
                    <h3>{atendimento.clienteNome}</h3>
                    <span className={`situacao situacao-${status.toLowerCase()}`}>
                        {SITUACOES[status]}
                    </span>
                </div>
                <p>
                    {atendimento.servico} · {formatarPreco(atendimento.preco)}
                </p>
                <p className="atendimento-telefone">{formatarTelefone(atendimento.clienteTelefone)}</p>

                {erro && (
                    <p className="aviso aviso-erro" role="alert">
                        {erro}
                    </p>
                )}

                {confirmando ? (
                    <div className="aviso">
                        <p>
                            <strong>Cancelar este atendimento?</strong> A cliente não é avisada
                            automaticamente.
                        </p>
                        <div className="acoes">
                            <button
                                type="button"
                                className="botao"
                                onClick={() => mudar('cancelar')}
                                disabled={enviando}
                            >
                                {enviando ? 'Cancelando…' : 'Sim, cancelar'}
                            </button>
                            <button
                                type="button"
                                className="botao botao-secundario"
                                onClick={() => setConfirmando(false)}
                                disabled={enviando}
                            >
                                Voltar
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="acoes">
                        <a
                            className="botao botao-secundario"
                            href={linkDoWhatsApp(
                                atendimento.clienteTelefone,
                                mensagemPara(atendimento, jaComecou),
                            )}
                            target="_blank"
                            rel="noreferrer"
                        >
                            <MessageCircle size={18} aria-hidden="true" /> WhatsApp
                        </a>
                        {podeConcluir && (
                            <button
                                type="button"
                                className="botao"
                                onClick={() => mudar('concluir')}
                                disabled={enviando}
                            >
                                Concluir
                            </button>
                        )}
                        {podeMarcarFalta && (
                            <button
                                type="button"
                                className="botao botao-secundario"
                                onClick={() => mudar('falta')}
                                disabled={enviando}
                            >
                                Marcar falta
                            </button>
                        )}
                        {podeCancelar && (
                            <button
                                type="button"
                                className="botao botao-secundario"
                                onClick={() => setConfirmando(true)}
                                disabled={enviando}
                            >
                                Cancelar
                            </button>
                        )}
                    </div>
                )}
            </div>
        </li>
    )
}

export default CartaoAtendimento