const longa = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
const mesAno = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })

export function paraIso(data) {
    const ano = data.getFullYear()
    const mes = String(data.getMonth() + 1).padStart(2, '0')
    const dia = String(data.getDate()).padStart(2, '0')
    return `${ano}-${mes}-${dia}`
}

export function deIso(iso) {
    const [ano, mes, dia] = iso.split('-').map(Number)
    return new Date(ano, mes - 1, dia)
}

export function formatarDataLonga(iso) {
    return longa.format(deIso(iso))
}

export function formatarMesAno(primeiroDia) {
    const texto = mesAno.format(primeiroDia)
    return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export function mesesAPartirDeHoje(quantidade) {
    const hoje = new Date()
    return Array.from(
        { length: quantidade },
        (_, i) => new Date(hoje.getFullYear(), hoje.getMonth() + i, 1),
    )
}

export function diasDoMes(primeiroDia) {
    const ano = primeiroDia.getFullYear()
    const mes = primeiroDia.getMonth()
    const total = new Date(ano, mes + 1, 0).getDate()
    return Array.from({ length: total }, (_, i) => new Date(ano, mes, i + 1))
}

export function somarDias(iso, dias) {
    const data = deIso(iso)
    data.setDate(data.getDate() + dias)
    return paraIso(data)
}

export function mesInteiro(deslocamento) {
    const hoje = new Date()
    const ano = hoje.getFullYear()
    const mes = hoje.getMonth() + deslocamento
    return { inicio: paraIso(new Date(ano, mes, 1)), fim: paraIso(new Date(ano, mes + 1, 0)) }
}