import { useState } from 'react'
import { api, mensagemDeErro } from '../api.js'
import { formatarDuracao, formatarTelefone } from '../formatos.js'
import Resumo from './Resumo.jsx'

function FormularioAgendamento({ servico, data, horario, onConfirmado, onConflito }) {
    const [nome, setNome] = useState('')
    const [telefone, setTelefone] = useState('')
    const [erros, setErros] = useState({})
    const [erro, setErro] = useState('')
    const [enviando, setEnviando] = useState(false)

    function validar() {
        const novos = {}
        if (!nome.trim()) {
            novos.clienteNome = 'Informe seu nome.'
        }
        if (telefone.replace(/\D/g, '').length < 10) {
            novos.clienteTelefone = 'Informe o telefone com DDD.'
        }
        return novos
    }

    async function enviar(evento) {
        evento.preventDefault()
        const novos = validar()
        setErros(novos)
        setErro('')
        if (Object.keys(novos).length > 0) return

        setEnviando(true)
        try {
            const resposta = await api.post('/agendamentos', {
                clienteNome: nome.trim(),
                clienteTelefone: telefone,
                servicoId: servico.id,
                data,
                hora: horario,
            })
            onConfirmado(resposta.data)
        } catch (e) {
            setErros(e.response?.data?.detalhes ?? {})
            setErro(mensagemDeErro(e))
            if (e.response?.status === 409) onConflito()
        } finally {
            setEnviando(false)
        }
    }

    return (
        <form onSubmit={enviar} noValidate>
            <Resumo
                servico={servico.nome}
                data={data}
                horario={horario && `${horario} (${formatarDuracao(servico.duracaoMin)})`}
                preco={servico.preco}
            />

            <div className="campos">
                <div className="campo">
                    <label htmlFor="nome">Seu nome</label>
                    <input
                        id="nome"
                        type="text"
                        autoComplete="name"
                        maxLength={100}
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        aria-invalid={Boolean(erros.clienteNome)}
                        aria-describedby={erros.clienteNome ? 'nome-erro' : undefined}
                    />
                    {erros.clienteNome && (
                        <p id="nome-erro" className="campo-erro">
                            {erros.clienteNome}
                        </p>
                    )}
                </div>

                <div className="campo">
                    <label htmlFor="telefone">WhatsApp ou telefone</label>
                    <input
                        id="telefone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel-national"
                        placeholder="(00) 00000-0000"
                        value={telefone}
                        onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
                        aria-invalid={Boolean(erros.clienteTelefone)}
                        aria-describedby={erros.clienteTelefone ? 'telefone-erro' : undefined}
                    />
                    {erros.clienteTelefone && (
                        <p id="telefone-erro" className="campo-erro">
                            {erros.clienteTelefone}
                        </p>
                    )}
                </div>
            </div>

            {erro && (
                <p className="aviso aviso-erro" role="alert">
                    {erro}
                </p>
            )}

            <button type="submit" className="botao botao-largo" disabled={!horario || enviando}>
                {enviando ? 'Confirmando…' : 'Confirmar agendamento'}
            </button>
            {!horario && <p className="dica">Escolha o dia e o horário acima para confirmar.</p>}
        </form>
    )
}

export default FormularioAgendamento