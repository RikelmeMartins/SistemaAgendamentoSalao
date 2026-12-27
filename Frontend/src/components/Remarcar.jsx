import { useState } from 'react'
import { api, mensagemDeErro } from '../api.js'
import EscolhaHorario from './EscolhaHorario.jsx'

function Remarcar({ agendamento, onRemarcado, onVoltar }) {
    const [data, setData] = useState(agendamento.data)
    const [horario, setHorario] = useState('')
    const [recarga, setRecarga] = useState(0)
    const [erro, setErro] = useState('')
    const [enviando, setEnviando] = useState(false)

    function escolherData(nova) {
        setData(nova)
        setHorario('')
    }

    async function confirmar() {
        setErro('')
        setEnviando(true)
        try {
            const resposta = await api.patch(`/agendamentos/${agendamento.token}/remarcar`, {
                data,
                hora: horario,
            })
            onRemarcado(resposta.data)
        } catch (e) {
            setErro(mensagemDeErro(e))
            if (e.response?.status === 409) {
                setHorario('')
                setRecarga((r) => r + 1)
            }
        } finally {
            setEnviando(false)
        }
    }

    return (
        <div className="remarcar">
            <h3>Escolha o novo dia e horário</h3>

            <EscolhaHorario
                token={agendamento.token}
                data={data}
                onData={escolherData}
                horario={horario}
                onHorario={setHorario}
                recarga={recarga}
            />

            {erro && (
                <div className="aviso aviso-erro" role="alert">
                    <p>{erro}</p>
                </div>
            )}

            <div className="acoes">
                <button type="button" className="botao" onClick={confirmar} disabled={!horario || enviando}>
                    {enviando ? 'Remarcando…' : 'Confirmar novo horário'}
                </button>
                <button
                    type="button"
                    className="botao botao-secundario"
                    onClick={onVoltar}
                    disabled={enviando}
                >
                    Voltar
                </button>
            </div>
            {!horario && <p className="dica">Escolha o dia e o horário acima para confirmar.</p>}
        </div>
    )
}

export default Remarcar