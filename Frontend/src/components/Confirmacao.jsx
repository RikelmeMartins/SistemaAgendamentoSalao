import { useEffect, useRef, useState } from 'react'
import { CircleCheck, Copy } from 'lucide-react'
import { Link } from 'react-router-dom'
import Resumo from './Resumo.jsx'

function Confirmacao({ agendamento }) {
    const titulo = useRef(null)
    const [copiado, setCopiado] = useState(false)

    const caminho = `/agendamento/${agendamento.token}`
    const link = `${window.location.origin}${caminho}`
    const primeiroNome = agendamento.clienteNome.split(' ')[0]

    useEffect(() => {
        titulo.current?.focus()
    }, [])

    async function copiar() {
        try {
            await navigator.clipboard.writeText(link)
            setCopiado(true)
        } catch {
            setCopiado(false)
        }
    }

    return (
        <div className="cartao confirmacao">
            <CircleCheck size={44} className="confirmacao-icone" aria-hidden="true" />
            <h3 ref={titulo} tabIndex={-1}>
                Agendamento confirmado!
            </h3>
            <p className="texto-suave">Tudo certo, {primeiroNome}! Seu horário está reservado.</p>

            <Resumo
                servico={agendamento.servico}
                data={agendamento.data}
                horario={`${agendamento.hora} às ${agendamento.horaFim}`}
                preco={agendamento.preco}
            />

            <div className="aviso">
                <p>
                    <strong>Guarde este link.</strong> É por ele que você confere, cancela ou remarca seu
                    horário, com pelo menos 3 horas de antecedência.
                </p>
                <p className="link-agendamento">{link}</p>
                <div className="acoes">
                    <button type="button" className="botao" onClick={copiar}>
                        <Copy size={18} aria-hidden="true" /> {copiado ? 'Link copiado!' : 'Copiar link'}
                    </button>
                    <Link to={caminho} className="botao botao-secundario">
                        Ver meu agendamento
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default Confirmacao