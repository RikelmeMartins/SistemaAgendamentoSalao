import { Check, Clock } from 'lucide-react'
import { formatarDuracao, formatarPreco } from '../formatos.js'

function ListaServicos({ servicos, selecionado, onSelecionar }) {
    if (servicos.length === 0) {
        return <p className="aviso">Nenhum serviço disponível no momento.</p>
    }

    return (
        <ul className="servicos">
            {servicos.map((servico) => {
                const ativo = selecionado?.id === servico.id
                return (
                    <li key={servico.id}>
                        <button
                            type="button"
                            className="servico"
                            aria-pressed={ativo}
                            onClick={() => onSelecionar(servico)}
                        >
                            <span className="servico-marcador" aria-hidden="true">
                                {ativo && <Check size={16} />}
                            </span>
                            <span className="servico-info">
                                <span className="servico-nome">{servico.nome}</span>
                                <span className="servico-duracao">
                                    <Clock size={14} aria-hidden="true" /> {formatarDuracao(servico.duracaoMin)}
                                </span>
                            </span>
                            <span className="servico-preco">{formatarPreco(servico.preco)}</span>
                        </button>
                    </li>
                )
            })}
        </ul>
    )
}

export default ListaServicos