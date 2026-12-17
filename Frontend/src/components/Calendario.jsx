import { useState } from 'react'
import { diasDoMes, formatarDataLonga, formatarMesAno, mesesAPartirDeHoje, paraIso } from '../datas.js'

const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

function Calendario({ data, onData }) {
    const [meses] = useState(() => mesesAPartirDeHoje(2))
    const [hoje] = useState(() => paraIso(new Date()))

    return (
        <div className="calendarios">
            {meses.map((primeiroDia) => (
                <div key={paraIso(primeiroDia)} className="calendario">
                    <p className="calendario-mes">{formatarMesAno(primeiroDia)}</p>
                    <div className="calendario-grade">
                        {SEMANA.map((letra, i) => (
                            <span key={i} className="calendario-semana" aria-hidden="true">
                                {letra}
                            </span>
                        ))}
                        {diasDoMes(primeiroDia).map((dia) => {
                            const iso = paraIso(dia)
                            return (
                                <button
                                    key={iso}
                                    type="button"
                                    className="calendario-dia"
                                    style={dia.getDate() === 1 ? { gridColumnStart: dia.getDay() + 1 } : undefined}
                                    disabled={iso < hoje}
                                    aria-pressed={iso === data}
                                    aria-current={iso === hoje ? 'date' : undefined}
                                    aria-label={formatarDataLonga(iso)}
                                    onClick={() => onData(iso)}
                                >
                                    {dia.getDate()}
                                </button>
                            )
                        })}
                    </div>
                </div>
            ))}
        </div>
    )
}

export default Calendario