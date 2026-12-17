import { formatarDataLonga } from '../datas.js'
import { formatarPreco } from '../formatos.js'

function Resumo({ servico, data, horario, preco }) {
    return (
        <dl className="resumo">
            <div>
                <dt>Serviço</dt>
                <dd>{servico}</dd>
            </div>
            <div>
                <dt>Dia</dt>
                <dd>{formatarDataLonga(data)}</dd>
            </div>
            <div>
                <dt>Horário</dt>
                <dd>{horario || 'Escolha um horário'}</dd>
            </div>
            <div>
                <dt>Valor</dt>
                <dd>{formatarPreco(preco)}</dd>
            </div>
        </dl>
    )
}

export default Resumo