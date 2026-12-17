import axios from 'axios'

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api',
})

export function mensagemDeErro(erro) {
    return erro.response?.data?.erro ?? 'Não foi possível conectar. Tente novamente em instantes.'
}