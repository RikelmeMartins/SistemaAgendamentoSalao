import { useEffect, useState } from 'react'
import { api, mensagemDeErro } from '../api.js'
import { formatarDataLonga } from '../datas.js'
import Calendario from './Calendario.jsx'

function EscolhaHorario({ servico, data, onData, horario, onHorario, recarga }) {
    const [tentativa, setTentativa] = useState(0)
    const [resultado, setResultado] = useState({ chave: '', horarios: [], erro: '' })

    const chave = `${servico.id}|${data}|${tentativa}|${recarga}`
    const carregando = resultado.chave !== chave

    useEffect(() => {
        let ativo = true
        api
            .get('/disponibilidade', { params: { data, servicoId: servico.id } })
            .then((resposta) => {
                if (ativo) setResultado({ chave, horarios: resposta.data, erro: '' })
            })
            .catch((e) => {
                if (ativo) setResultado({ chave, horarios: [], erro: mensagemDeErro(e) })
            })
        return () => {
            ativo = false
        }
    }, [chave, data, servico.id])

    return (
        <>
            <Calendario data={data} onData={onData} />

            <div className="horarios-area" aria-live="polite">
                <p className="horarios-titulo">Horários de {formatarDataLonga(data)}</p>

                {carregando && <p className="aviso">Buscando horários livres…</p>}

                {!carregando && resultado.erro && (
                    <div className="aviso aviso-erro" role="alert">
                        <p>{resultado.erro}</p>
                        <button type="button" className="botao-link" onClick={() => setTentativa((t) => t + 1)}>
                            Tentar de novo
                        </button>
                    </div>
                )}

                {!carregando && !resultado.erro && resultado.horarios.length === 0 && (
                    <p className="aviso">Nenhum horário livre neste dia. Escolha outro dia no calendário.</p>
                )}

                {!carregando && resultado.horarios.length > 0 && (
                    <ul className="horarios">
                        {resultado.horarios.map((h) => (
                            <li key={h}>
                                <button
                                    type="button"
                                    className="horario"
                                    aria-pressed={h === horario}
                                    onClick={() => onHorario(h)}
                                >
                                    {h}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    )
}

export default EscolhaHorario