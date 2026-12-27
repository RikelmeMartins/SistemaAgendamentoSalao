import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { api, mensagemDeErro } from '../api.js'
import { formatarDuracao, formatarPreco } from '../formatos.js'
import FormularioServico from './FormularioServico.jsx'

function ServicosAdmin() {
    const [servicos, setServicos] = useState(null)
    const [tentativa, setTentativa] = useState(0)
    const [erroLista, setErroLista] = useState('')
    const [aberto, setAberto] = useState(null)
    const [mudando, setMudando] = useState(null)
    const [mensagem, setMensagem] = useState('')
    const [erro, setErro] = useState('')

    useEffect(() => {
        let ativo = true
        api
            .get('/admin/servicos')
            .then((resposta) => {
                if (ativo) setServicos(resposta.data)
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

    function abrir(qual) {
        setAberto(qual)
        setMensagem('')
        setErro('')
    }

    function guardar(salvo, texto) {
        setServicos((lista) =>
            [...lista.filter((s) => s.id !== salvo.id), salvo].sort((a, b) =>
                a.nome.localeCompare(b.nome, 'pt-BR'),
            ),
        )
        setMensagem(texto)
    }

    function salvou(salvo) {
        guardar(salvo, `${salvo.nome} foi salvo.`)
        setAberto(null)
    }

    async function mudarAtivo(servico) {
        setMensagem('')
        setErro('')
        setMudando(servico.id)
        try {
            const acao = servico.ativo ? 'desativar' : 'ativar'
            const resposta = await api.patch(`/admin/servicos/${servico.id}/${acao}`)
            guardar(
                resposta.data,
                resposta.data.ativo
                    ? `${servico.nome} voltou a aparecer no site.`
                    : `${servico.nome} não aparece mais no site.`,
            )
        } catch (e) {
            setErro(mensagemDeErro(e))
        } finally {
            setMudando(null)
        }
    }

    return (
        <section className="servicos-admin">
            <div className="painel-topo">
                <h2>Serviços</h2>
                {servicos && aberto !== 'novo' && (
                    <button type="button" className="botao" onClick={() => abrir('novo')}>
                        <Plus size={18} aria-hidden="true" /> Novo serviço
                    </button>
                )}
            </div>

            {mensagem && (
                <p className="aviso aviso-sucesso" role="status">
                    {mensagem}
                </p>
            )}
            {erro && (
                <p className="aviso aviso-erro" role="alert">
                    {erro}
                </p>
            )}

            {erroLista && (
                <div className="aviso aviso-erro" role="alert">
                    <p>{erroLista}</p>
                    <button type="button" className="botao-link" onClick={tentarDeNovo}>
                        Tentar de novo
                    </button>
                </div>
            )}
            {!erroLista && servicos === null && <p className="aviso">Carregando serviços…</p>}

            {aberto === 'novo' && (
                <FormularioServico onSalvo={salvou} onCancelar={() => abrir(null)} />
            )}

            {servicos?.length === 0 && aberto !== 'novo' && (
                <p className="aviso">Nenhum serviço cadastrado ainda.</p>
            )}

            {servicos?.length > 0 && (
                <ul className="lista-admin">
                    {servicos.map((s) =>
                        aberto === s.id ? (
                            <li key={s.id}>
                                <FormularioServico
                                    servico={s}
                                    onSalvo={salvou}
                                    onCancelar={() => abrir(null)}
                                />
                            </li>
                        ) : (
                            <li key={s.id} className="item-admin">
                                <div>
                                    <h3>
                                        {s.nome}
                                        {!s.ativo && <span className="situacao">Inativo</span>}
                                    </h3>
                                    <p className="texto-suave">
                                        {formatarDuracao(s.duracaoMin)} · {formatarPreco(s.preco)}
                                    </p>
                                </div>
                                <div className="acoes">
                                    <button
                                        type="button"
                                        className="botao botao-secundario"
                                        aria-label={`Editar ${s.nome}`}
                                        onClick={() => abrir(s.id)}
                                    >
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        className="botao botao-secundario"
                                        aria-label={`${s.ativo ? 'Desativar' : 'Ativar'} ${s.nome}`}
                                        onClick={() => mudarAtivo(s)}
                                        disabled={mudando === s.id}
                                    >
                                        {s.ativo ? 'Desativar' : 'Ativar'}
                                    </button>
                                </div>
                            </li>
                        ),
                    )}
                </ul>
            )}
        </section>
    )
}

export default ServicosAdmin