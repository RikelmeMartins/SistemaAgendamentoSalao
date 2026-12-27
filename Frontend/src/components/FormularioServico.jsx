import { useState } from 'react'
import { api, mensagemDeErro } from '../api.js'

function precoParaTexto(preco) {
    return preco.toFixed(2).replace('.', ',')
}

function FormularioServico({ servico, onSalvo, onCancelar }) {
    const [nome, setNome] = useState(servico?.nome ?? '')
    const [duracao, setDuracao] = useState(servico ? String(servico.duracaoMin) : '')
    const [preco, setPreco] = useState(servico ? precoParaTexto(servico.preco) : '')
    const [erros, setErros] = useState({})
    const [erro, setErro] = useState('')
    const [enviando, setEnviando] = useState(false)

    function validar() {
        const novos = {}
        const minutos = Number(duracao)
        if (!nome.trim()) {
            novos.nome = 'Informe o nome do serviço.'
        }
        if (!Number.isInteger(minutos) || minutos < 5 || minutos > 480) {
            novos.duracaoMin = 'Informe de 5 a 480 minutos.'
        }
        if (!/^\d{1,8}([.,]\d{1,2})?$/.test(preco.trim())) {
            novos.preco = 'Informe o preço, por exemplo 45,00.'
        }
        return novos
    }

    async function salvar(evento) {
        evento.preventDefault()
        const novos = validar()
        setErros(novos)
        setErro('')
        if (Object.keys(novos).length > 0) return

        const dados = {
            nome: nome.trim(),
            duracaoMin: Number(duracao),
            preco: Number(preco.trim().replace(',', '.')),
        }

        setEnviando(true)
        try {
            const resposta = servico
                ? await api.put(`/admin/servicos/${servico.id}`, dados)
                : await api.post('/admin/servicos', dados)
            onSalvo(resposta.data)
        } catch (e) {
            setErros(e.response?.data?.detalhes ?? {})
            setErro(mensagemDeErro(e))
        } finally {
            setEnviando(false)
        }
    }

    return (
        <form className="cartao" onSubmit={salvar} noValidate>
            <h3>{servico ? 'Editar serviço' : 'Novo serviço'}</h3>

            <div className="campos">
                <div className="campo campo-largo">
                    <label htmlFor="servico-nome">Nome</label>
                    <input
                        id="servico-nome"
                        type="text"
                        maxLength={100}
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        aria-invalid={Boolean(erros.nome)}
                        aria-describedby={erros.nome ? 'servico-nome-erro' : undefined}
                    />
                    {erros.nome && (
                        <p id="servico-nome-erro" className="campo-erro">
                            {erros.nome}
                        </p>
                    )}
                </div>

                <div className="campo">
                    <label htmlFor="servico-duracao">Duração (minutos)</label>
                    <input
                        id="servico-duracao"
                        type="text"
                        inputMode="numeric"
                        placeholder="45"
                        value={duracao}
                        onChange={(e) => setDuracao(e.target.value)}
                        aria-invalid={Boolean(erros.duracaoMin)}
                        aria-describedby={erros.duracaoMin ? 'servico-duracao-erro' : undefined}
                    />
                    {erros.duracaoMin && (
                        <p id="servico-duracao-erro" className="campo-erro">
                            {erros.duracaoMin}
                        </p>
                    )}
                </div>

                <div className="campo">
                    <label htmlFor="servico-preco">Preço (R$)</label>
                    <input
                        id="servico-preco"
                        type="text"
                        inputMode="decimal"
                        placeholder="45,00"
                        value={preco}
                        onChange={(e) => setPreco(e.target.value)}
                        aria-invalid={Boolean(erros.preco)}
                        aria-describedby={erros.preco ? 'servico-preco-erro' : undefined}
                    />
                    {erros.preco && (
                        <p id="servico-preco-erro" className="campo-erro">
                            {erros.preco}
                        </p>
                    )}
                </div>
            </div>

            {erro && (
                <p className="aviso aviso-erro" role="alert">
                    {erro}
                </p>
            )}

            <div className="acoes">
                <button type="submit" className="botao" disabled={enviando}>
                    {enviando ? 'Salvando…' : 'Salvar'}
                </button>
                <button
                    type="button"
                    className="botao botao-secundario"
                    onClick={onCancelar}
                    disabled={enviando}
                >
                    Voltar
                </button>
            </div>
        </form>
    )
}

export default FormularioServico