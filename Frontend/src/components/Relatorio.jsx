import { useEffect, useState } from 'react'
import { api, mensagemDeErro } from '../api.js'
import { mesInteiro } from '../datas.js'
import { formatarPreco } from '../formatos.js'

function avisoDePendentes(quantidade) {
    return quantidade === 1
        ? '1 atendimento já passou e ainda não foi marcado como concluído ou falta. Ele não entra no faturamento.'
        : `${quantidade} atendimentos já passaram e ainda não foram marcados como concluído ou falta. Eles não entram no faturamento.`
}

function Relatorio() {
    const [periodo, setPeriodo] = useState(() => mesInteiro(0))
    const [tentativa, setTentativa] = useState(0)
    const [resultado, setResultado] = useState({ chave: '', relatorio: null, erro: '' })

    const { inicio, fim } = periodo
    const chave = `${inicio}|${fim}|${tentativa}`
    const carregando = resultado.chave !== chave
    const relatorio = carregando ? null : resultado.relatorio

    useEffect(() => {
        let ativo = true
        api
            .get('/admin/relatorio', { params: { inicio, fim } })
            .then((resposta) => {
                if (ativo) setResultado({ chave, relatorio: resposta.data, erro: '' })
            })
            .catch((e) => {
                if (ativo) setResultado({ chave, relatorio: null, erro: mensagemDeErro(e) })
            })
        return () => {
            ativo = false
        }
    }, [chave, inicio, fim])

    function mudarData(campo, valor) {
        if (valor) setPeriodo((p) => ({ ...p, [campo]: valor }))
    }

    return (
        <section className="secao-admin">
            <h2>Relatório</h2>
            <p className="texto-suave">
                O faturamento soma só os atendimentos marcados como concluídos.
            </p>

            <div className="cartao">
                <div className="campos">
                    <div className="campo">
                        <label htmlFor="relatorio-inicio">De</label>
                        <input
                            id="relatorio-inicio"
                            type="date"
                            value={inicio}
                            onChange={(e) => mudarData('inicio', e.target.value)}
                        />
                    </div>
                    <div className="campo">
                        <label htmlFor="relatorio-fim">Até</label>
                        <input
                            id="relatorio-fim"
                            type="date"
                            value={fim}
                            onChange={(e) => mudarData('fim', e.target.value)}
                        />
                    </div>
                </div>
                <div className="acoes">
                    <button
                        type="button"
                        className="botao botao-secundario"
                        onClick={() => setPeriodo(mesInteiro(0))}
                    >
                        Este mês
                    </button>
                    <button
                        type="button"
                        className="botao botao-secundario"
                        onClick={() => setPeriodo(mesInteiro(-1))}
                    >
                        Mês passado
                    </button>
                </div>
            </div>

            {carregando && <p className="aviso">Carregando relatório…</p>}

            {!carregando && resultado.erro && (
                <div className="aviso aviso-erro" role="alert">
                    <p>{resultado.erro}</p>
                    <button
                        type="button"
                        className="botao-link"
                        onClick={() => setTentativa((t) => t + 1)}
                    >
                        Tentar de novo
                    </button>
                </div>
            )}

            {relatorio && (
                <>
                    {relatorio.pendentes > 0 && (
                        <p className="aviso">{avisoDePendentes(relatorio.pendentes)}</p>
                    )}

                    <dl className="numeros">
                        <div className="numero-principal">
                            <dt>Faturamento</dt>
                            <dd>{formatarPreco(relatorio.faturamento)}</dd>
                        </div>
                        <div>
                            <dt>Concluídos</dt>
                            <dd>{relatorio.concluidos}</dd>
                        </div>
                        <div>
                            <dt>Faltas</dt>
                            <dd>{relatorio.faltas}</dd>
                        </div>
                        <div>
                            <dt>Cancelados</dt>
                            <dd>{relatorio.cancelados}</dd>
                        </div>
                    </dl>

                    {relatorio.porServico.length === 0 ? (
                        <p className="aviso">Nenhum atendimento concluído neste período.</p>
                    ) : (
                        <div className="cartao">
                            <h3>Por serviço</h3>
                            <table className="tabela">
                                <thead>
                                    <tr>
                                        <th scope="col">Serviço</th>
                                        <th scope="col">Qtd.</th>
                                        <th scope="col">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {relatorio.porServico.map((s, i) => (
                                        <tr key={i}>
                                            <td>{s.servico}</td>
                                            <td>{s.quantidade}</td>
                                            <td>{formatarPreco(s.total)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </section>
    )
}

export default Relatorio