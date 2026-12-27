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

export function formatarTelefone(valor) {
    const d = valor.replace(/\D/g, '').slice(0, 11)
    if (d.length <= 2) return d.length ? `(${d}` : ''
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export function linkDoWhatsApp(telefone, mensagem) {
    return `https://wa.me/55${telefone}?text=${encodeURIComponent(mensagem)}`
}