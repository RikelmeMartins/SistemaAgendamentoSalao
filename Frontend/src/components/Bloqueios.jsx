import { useEffect, useState } from 'react'
import { api, mensagemDeErro } from '../api.js'
import { formatarDataLonga, paraIso, somarDias } from '../datas.js'

function descrever(bloqueio) {
    const [diaInicio, horaInicio] = bloqueio.inicio.split('T')
    const [diaFim, horaFim] = bloqueio.fim.split('T')
    let texto

    if (horaInicio === '00:00' && horaFim === '00:00') {
        const ultimoDia = somarDias(diaFim, -1)
        texto =
            ultimoDia === diaInicio
                ? `${formatarDataLonga(diaInicio)}, dia inteiro`
                : `${formatarDataLonga(diaInicio)} até ${formatarDataLonga(ultimoDia)}`
    } else if (diaInicio === diaFim) {
        texto = `${formatarDataLonga(diaInicio)}, das ${horaInicio} às ${horaFim}`
    } else {
        texto = `${formatarDataLonga(diaInicio)}, ${horaInicio}, até ${formatarDataLonga(diaFim)}, ${horaFim}`
    }
    return texto.charAt(0).toUpperCase() + texto.slice(1)
}

function Bloqueios() {
    const [hoje] = useState(() => paraIso(new Date()))
    const [bloqueios, setBloqueios] = useState(null)
    const [tentativa, setTentativa] = useState(0)
    const [erroLista, setErroLista] = useState('')
    const [diaInteiro, setDiaInteiro] = useState(true)
    const [dia, setDia] = useState('')
    const [ultimoDia, setUltimoDia] = useState('')
    const [horaInicio, setHoraInicio] = useState('')
    const [horaFim, setHoraFim] = useState('')
    const [motivo, setMotivo] = useState('')
    const [removendo, setRemovendo] = useState(null)
    const [erro, setErro] = useState('')
    const [mensagem, setMensagem] = useState('')
    const [enviando, setEnviando] = useState(false)

    useEffect(() => {
        let ativo = true
        api
            .get('/admin/bloqueios')
            .then((resposta) => {
                if (ativo) setBloqueios(resposta.data)
            })
            .catch((e) => {
                if (ativo) setErroLista(mensagemDeErro(e))
            })
        return () => {
            ativo = false
        }
    }, [tentativa])

    function tentarDeNovo() {
        setErroLista('')
        setTentativa((t) => t + 1)
    }

    function validar() {
        if (!dia) return 'Informe o dia.'
        if (diaInteiro) {
            return ultimoDia && ultimoDia < dia ? 'O último dia não pode ser antes do primeiro.' : ''
        }
        if (!horaInicio || !horaFim) return 'Informe a hora de início e a hora de fim.'
        if (horaFim <= horaInicio) return 'A hora de fim deve ser depois da hora de início.'
        return ''
    }

    async function bloquear(evento) {
        evento.preventDefault()
        setMensagem('')
        const problema = validar()
        setErro(problema)
        if (problema) return

        const periodo = diaInteiro
            ? { inicio: `${dia}T00:00`, fim: `${somarDias(ultimoDia || dia, 1)}T00:00` }
            : { inicio: `${dia}T${horaInicio}`, fim: `${dia}T${horaFim}` }

        setEnviando(true)
        try {
            const resposta = await api.post('/admin/bloqueios', { ...periodo, motivo: motivo.trim() })
            setBloqueios((lista) =>
                [...lista, resposta.data].sort((a, b) => a.inicio.localeCompare(b.inicio)),
            )
            setDia('')
            setUltimoDia('')
            setHoraInicio('')
            setHoraFim('')
            setMotivo('')
            setMensagem('Período bloqueado. O site não oferece mais esses horários.')
        } catch (e) {
            setErro(mensagemDeErro(e))
        } finally {
            setEnviando(false)
        }
    }

    async function remover(id) {
        setMensagem('')
        setErro('')
        setEnviando(true)
        try {
            await api.delete(`/admin/bloqueios/${id}`)
            setBloqueios((lista) => lista.filter((b) => b.id !== id))
            setMensagem('Bloqueio removido. Os horários voltaram para o site.')
        } catch (e) {
            setErro(mensagemDeErro(e))
        } finally {
            setRemovendo(null)
            setEnviando(false)
        }
    }

    return (
        <section className="secao-admin">
            <h2>Folgas e bloqueios</h2>
            <p className="texto-suave">
                Períodos em que o site não oferece horário: folgas, feriados ou compromissos.
            </p>

            {erroLista && (
                <div className="aviso aviso-erro" role="alert">
                    <p>{erroLista}</p>
                    <button type="button" className="botao-link" onClick={tentarDeNovo}>
                        Tentar de novo
                    </button>
                </div>
            )}
            {!erroLista && bloqueios === null && <p className="aviso">Carregando bloqueios…</p>}

            {bloqueios && (
                <>
                    <form className="cartao" onSubmit={bloquear} noValidate>
                        <h3>Bloquear período</h3>

                        <fieldset className="opcoes">
                            <legend>O que bloquear</legend>
                            <label>
                                <input
                                    type="radio"
                                    name="tipo-bloqueio"
                                    checked={diaInteiro}
                                    onChange={() => setDiaInteiro(true)}
                                />
                                Dias inteiros
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    name="tipo-bloqueio"
                                    checked={!diaInteiro}
                                    onChange={() => setDiaInteiro(false)}
                                />
                                Parte de um dia
                            </label>
                        </fieldset>

                        <div className="campos">
                            <div className={diaInteiro ? 'campo' : 'campo campo-largo'}>
                                <label htmlFor="bloqueio-dia">
                                    {diaInteiro ? 'Primeiro dia' : 'Dia'}
                                </label>
                                <input
                                    id="bloqueio-dia"
                                    type="date"
                                    min={hoje}
                                    value={dia}
                                    onChange={(e) => setDia(e.target.value)}
                                />
                            </div>

                            {diaInteiro ? (
                                <div className="campo">
                                    <label htmlFor="bloqueio-ultimo">Último dia (opcional)</label>
                                    <input
                                        id="bloqueio-ultimo"
                                        type="date"
                                        min={dia || hoje}
                                        value={ultimoDia}
                                        onChange={(e) => setUltimoDia(e.target.value)}
                                    />
                                </div>
                            ) : (
                                <>
                                    <div className="campo">
                                        <label htmlFor="bloqueio-inicio">Início</label>
                                        <input
                                            id="bloqueio-inicio"
                                            type="time"
                                            value={horaInicio}
                                            onChange={(e) => setHoraInicio(e.target.value)}
                                        />
                                    </div>
                                    <div className="campo">
                                        <label htmlFor="bloqueio-fim">Fim</label>
                                        <input
                                            id="bloqueio-fim"
                                            type="time"
                                            value={horaFim}
                                            onChange={(e) => setHoraFim(e.target.value)}
                                        />
                                    </div>
                                </>
                            )}

                            <div className="campo campo-largo">
                                <label htmlFor="bloqueio-motivo">Motivo (opcional)</label>
                                <input
                                    id="bloqueio-motivo"
                                    type="text"
                                    maxLength={150}
                                    placeholder="Feriado"
                                    value={motivo}
                                    onChange={(e) => setMotivo(e.target.value)}
                                />
                            </div>
                        </div>

                        <p className="aviso">
                            Atendimentos já marcados nesse período continuam na agenda. Se precisar,
                            cancele por lá e avise a cliente.
                        </p>

                        <button type="submit" className="botao" disabled={enviando}>
                            {enviando ? 'Salvando…' : 'Bloquear'}
                        </button>
                    </form>

                    {erro && (
                        <p className="aviso aviso-erro" role="alert">
                            {erro}
                        </p>
                    )}
                    {mensagem && (
                        <p className="aviso aviso-sucesso" role="status">
                            {mensagem}
                        </p>
                    )}

                    {bloqueios.length === 0 ? (
                        <p className="aviso">Nenhum bloqueio marcado.</p>
                    ) : (
                        <ul className="lista-admin">
                            {bloqueios.map((b) => (
                                <li key={b.id} className="item-admin">
                                    <div>
                                        <h3>{descrever(b)}</h3>
                                        {b.motivo && <p className="texto-suave">{b.motivo}</p>}
                                    </div>
                                    <div className="acoes">
                                        {removendo === b.id ? (
                                            <>
                                                <button
                                                    type="button"
                                                    className="botao"
                                                    onClick={() => remover(b.id)}
                                                    disabled={enviando}
                                                >
                                                    Sim, remover
                                                </button>
                                                <button
                                                    type="button"
                                                    className="botao botao-secundario"
                                                    onClick={() => setRemovendo(null)}
                                                    disabled={enviando}
                                                >
                                                    Voltar
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                type="button"
                                                className="botao botao-secundario"
                                                aria-label={`Remover bloqueio: ${descrever(b)}`}
                                                onClick={() => setRemovendo(b.id)}
                                                disabled={enviando}
                                            >
                                                Remover
                                            </button>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}
        </section>
    )
}

export default Bloqueios