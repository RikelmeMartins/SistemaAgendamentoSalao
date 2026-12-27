import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { api, mensagemDeErro } from '../api.js'
import { formatarDataLonga, paraIso, somarDias } from '../datas.js'
import { formatarPreco } from '../formatos.js'
import CartaoAtendimento from './CartaoAtendimento.jsx'

function resumoDoDia(lista) {
    const validos = lista.filter((a) => a.status === 'AGENDADO' || a.status === 'CONCLUIDO')
    const total = validos.reduce((soma, a) => soma + a.preco, 0)
    const quantidade = validos.length === 1 ? '1 atendimento' : `${validos.length} atendimentos`
    return `${quantidade} · ${formatarPreco(total)}`
}

function Agenda() {
    const [dia, setDia] = useState(() => paraIso(new Date()))
    const [tentativa, setTentativa] = useState(0)
    const [resultado, setResultado] = useState({ chave: '', lista: [], erro: '' })

    const chave = `${dia}|${tentativa}`
    const carregando = resultado.chave !== chave

    useEffect(() => {
        let ativo = true
        api
            .get('/admin/agenda', { params: { inicio: dia } })
            .then((resposta) => {
                if (ativo) setResultado({ chave, lista: resposta.data, erro: '' })
            })
            .catch((e) => {
                if (ativo) setResultado({ chave, lista: [], erro: mensagemDeErro(e) })
            })
        return () => {
            ativo = false
        }
    }, [chave, dia])

    function atualizar(novo) {
        setResultado((r) => ({ ...r, lista: r.lista.map((a) => (a.id === novo.id ? novo : a)) }))
    }

    function recarregar() {
        setTentativa((t) => t + 1)
    }

    return (
        <section className="agenda">
            <div className="agenda-dias">
                <button
                    type="button"
                    className="botao botao-secundario botao-icone"
                    aria-label="Dia anterior"
                    onClick={() => setDia(somarDias(dia, -1))}
                >
                    <ChevronLeft size={20} aria-hidden="true" />
                </button>
                <input
                    type="date"
                    aria-label="Dia da agenda"
                    value={dia}
                    onChange={(e) => e.target.value && setDia(e.target.value)}
                />
                <button
                    type="button"
                    className="botao botao-secundario botao-icone"
                    aria-label="Próximo dia"
                    onClick={() => setDia(somarDias(dia, 1))}
                >
                    <ChevronRight size={20} aria-hidden="true" />
                </button>
                <button
                    type="button"
                    className="botao botao-secundario"
                    onClick={() => setDia(paraIso(new Date()))}
                >
                    Hoje
                </button>
                <button type="button" className="botao botao-secundario" onClick={recarregar}>
                    Atualizar
                </button>
            </div>

            <h2 className="agenda-titulo">{formatarDataLonga(dia)}</h2>

            <div aria-live="polite">
                {carregando && <p className="aviso">Carregando a agenda…</p>}

                {!carregando && resultado.erro && (
                    <div className="aviso aviso-erro">
                        <p>{resultado.erro}</p>
                        <button type="button" className="botao-link" onClick={recarregar}>
                            Tentar de novo
                        </button>
                    </div>
                )}

                {!carregando && !resultado.erro && resultado.lista.length === 0 && (
                    <p className="aviso">Nenhum atendimento neste dia.</p>
                )}

                {!carregando && resultado.lista.length > 0 && (
                    <p className="texto-suave">{resumoDoDia(resultado.lista)}</p>
                )}
            </div>

            {!carregando && resultado.lista.length > 0 && (
                <ul className="atendimentos">
                    {resultado.lista.map((a) => (
                        <CartaoAtendimento key={a.id} atendimento={a} onAtualizado={atualizar} />
                    ))}
                </ul>
            )}
        </section>
    )
}

export default Agenda