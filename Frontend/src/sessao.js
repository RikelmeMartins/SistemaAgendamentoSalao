const CHAVE = 'jk-token'

export function lerToken() {
    return localStorage.getItem(CHAVE)
}

export function guardarToken(token) {
    localStorage.setItem(CHAVE, token)
}

export function apagarToken() {
    localStorage.removeItem(CHAVE)
}