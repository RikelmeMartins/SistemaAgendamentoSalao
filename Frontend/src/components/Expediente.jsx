import { useEffect, useState } from 'react'
import { api, mensagemDeErro } from '../api.js'

const DIAS = [
    { numero: 1, nome: 'Segunda', curto: 'Seg' },
    { numero: 2, nome: 'Terça', curto: 'Ter' },
    { numero: 3, nome: 'Quarta', curto: 'Qua' },
    { numero: 4, nome: 'Quinta', curto: 'Qui' },
    { numero: 5, nome: 'Sexta', curto: 'Sex' },
    { numero: 6, nome: 'Sábado', curto: 'Sáb' },
    { numero: 7, nome: 'Domingo', curto: 'Dom' },
]

function Expediente() {
    const [periodos, setPeriodos] = useState(null)
    const [tentativa, setTentativa] = useState(0)
    const [erroLista, setErroLista] = useState('')
    const [dias, setDias] = useState([])
    const [inicio, setInicio] = useState('')
    const [fim, setFim] = useState('')
    const [erros, setErros] = useState([])
    const [mensagem, setMensagem] = useState('')
    const [enviando, setEnviando] = useState(false)

    useEffect(() => {
        let ativo = true
        api
            .get('/admin/horarios')
            .then((resposta) => {
                if (ativo) setPeriodos(resposta.data)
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

    function alternarDia(numero) {
        setDias((atuais) =>
            atuais.includes(numero) ? atuais.filter((d) => d !== numero) : [...atuais, numero],
        )
    }

    function validar() {
        if (dias.length === 0) return 'Escolha pelo menos um dia.'
        if (!inicio || !fim) return 'Informe a hora de início e a hora de fim.'
        if (fim <= inicio) return 'A hora de fim deve ser depois da hora de início.'
        return ''
    }

    async function adicionar(evento) {
        evento.preventDefault()
        setMensagem('')
        const problema = validar()
        setErros(problema ? [problema] : [])
        if (problema) return

        setEnviando(true)
        const salvos = []
        const falhas = []
        for (const dia of DIAS.filter((d) => dias.includes(d.numero))) {
            try {
                const resposta = await api.post('/admin/horarios', {
                    diaSemana: dia.numero,
                    horaInicio: inicio,
                    horaFim: fim,
                })
                salvos.push(resposta.data)
            } catch (e) {
                falhas.push({ dia, texto: `${dia.nome}: ${mensagemDeErro(e)}` })
            }
        }
        setPeriodos((lista) => [...lista, ...salvos])
        setDias(falhas.map((f) => f.dia.numero))
        setErros(falhas.map((f) => f.texto))
        if (salvos.length > 0) setMensagem(`Período das ${inicio} às ${fim} adicionado.`)
        setEnviando(false)
    }

    async function remover(periodo) {
        setMensagem('')
        setErros([])
        setEnviando(true)
        try {
            await api.delete(`/admin/horarios/${periodo.id}`)
            setPeriodos((lista) => lista.filter((p) => p.id !== periodo.id))
            setMensagem('Período removido.')
        } catch (e) {
            setErros([mensagemDeErro(e)])
        } finally {
            setEnviando(false)
        }
    }

    function periodosDo(dia) {
        return periodos
            .filter((p) => p.diaSemana === dia)
            .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))
    }

    return (
        <section className="secao-admin">
            <h2>Expediente</h2>
            <p className="texto-suave">
                Os dias e horários em que o site aceita agendamentos. Para o almoço, cadastre dois
                períodos no mesmo dia.
            </p>

            {erroLista && (
                <div className="aviso aviso-erro" role="alert">
                    <p>{erroLista}</p>
                    <button type="button" className="botao-link" onClick={tentarDeNovo}>
                        Tentar de novo
                    </button>
                </div>
            )}
            {!erroLista && periodos === null && <p className="aviso">Carregando expediente…</p>}

            {periodos && (
                <>
                    <form className="cartao" onSubmit={adicionar} noValidate>
                        <h3>Adicionar período</h3>

                        <fieldset className="opcoes">
                            <legend>Dias da semana</legend>
                            {DIAS.map((d) => (
                                <label key={d.numero}>
                                    <input
                                        type="checkbox"
                                        aria-label={d.nome}
                                        checked={dias.includes(d.numero)}
                                        onChange={() => alternarDia(d.numero)}
                                    />
                                    {d.curto}
                                </label>
                            ))}
                        </fieldset>

                        <div className="campos">
                            <div className="campo">
                                <label htmlFor="expediente-inicio">Início</label>
                                <input
                                    id="expediente-inicio"
                                    type="time"
                                    value={inicio}
                                    onChange={(e) => setInicio(e.target.value)}
                                />
                            </div>
                            <div className="campo">
                                <label htmlFor="expediente-fim">Fim</label>
                                <input
                                    id="expediente-fim"
                                    type="time"
                                    value={fim}
                                    onChange={(e) => setFim(e.target.value)}
                                />
                            </div>
                        </div>

                        {erros.length > 0 && (
                            <div className="aviso aviso-erro" role="alert">
                                {erros.map((texto) => (
                                    <p key={texto}>{texto}</p>
                                ))}
                            </div>
                        )}

                        <button type="submit" className="botao" disabled={enviando}>
                            {enviando ? 'Salvando…' : 'Adicionar'}
                        </button>
                    </form>

                    {mensagem && (
                        <p className="aviso aviso-sucesso" role="status">
                            {mensagem}
                        </p>
                    )}

                    <ul className="lista-admin">
                        {DIAS.map((d) => (
                            <li key={d.numero} className="item-admin">
                                <h3>{d.nome}</h3>
                                {periodosDo(d.numero).length === 0 ? (
                                    <p className="texto-suave">Fechado</p>
                                ) : (
                                    <ul className="periodos">
                                        {periodosDo(d.numero).map((p) => (
                                            <li key={p.id}>
                                                {p.horaInicio} às {p.horaFim}
                                                <button
                                                    type="button"
                                                    className="botao-link"
                                                    aria-label={`Remover ${d.nome}, das ${p.horaInicio} às ${p.horaFim}`}
                                                    onClick={() => remover(p)}
                                                    disabled={enviando}
                                                >
                                                    Remover
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    )
}

export default Expediente