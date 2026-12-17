const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatarPreco(valor) {
    return moeda.format(valor)
}

export function formatarDuracao(minutos) {
    const horas = Math.floor(minutos / 60)
    const resto = minutos % 60
    if (horas === 0) return `${resto} min`
    if (resto === 0) return `${horas}h`
    return `${horas}h${String(resto).padStart(2, '0')}`
}