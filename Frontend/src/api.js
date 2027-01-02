import axios from 'axios'
import { apagarToken, lerToken } from './sessao.js'

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api',
})

function rotaDoPainel(config) {
    return config?.url?.startsWith('/admin') ?? false
}

api.interceptors.request.use((config) => {
    const token = lerToken()
    if (token && rotaDoPainel(config)) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

api.interceptors.response.use(
    (resposta) => resposta,
    (erro) => {
        if (erro.response?.status === 401 && rotaDoPainel(erro.config)) {
            apagarToken()
            window.location.assign('/entrar')
        }
        return Promise.reject(erro)
    },
)

export function mensagemDeErro(erro) {
    return erro.response?.data?.erro ?? 'Não foi possível conectar. Tente novamente em instantes.'
}