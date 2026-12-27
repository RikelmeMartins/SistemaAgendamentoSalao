import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { api, mensagemDeErro } from '../api.js'
import { guardarToken, lerToken } from '../sessao.js'

function Entrar() {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')
    const [erro, setErro] = useState('')
    const [enviando, setEnviando] = useState(false)

    async function entrar(evento) {
        evento.preventDefault()
        if (!email.trim() || !senha) {
            setErro('Informe o e-mail e a senha.')
            return
        }

        setErro('')
        setEnviando(true)
        try {
            const resposta = await api.post('/login', { email: email.trim(), senha })
            guardarToken(resposta.data.token)
            navigate('/painel', { replace: true })
        } catch (e) {
            setErro(mensagemDeErro(e))
            setSenha('')
        } finally {
            setEnviando(false)
        }
    }

    if (lerToken()) return <Navigate to="/painel" replace />

    return (
        <section className="entrar">
            <h1>Área do salão</h1>
            <p className="texto-suave">Acesso só para a administração.</p>

            <form className="cartao" onSubmit={entrar} noValidate>
                <div className="campos">
                    <div className="campo">
                        <label htmlFor="email">E-mail</label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="username"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="campo">
                        <label htmlFor="senha">Senha</label>
                        <input
                            id="senha"
                            type="password"
                            autoComplete="current-password"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                        />
                    </div>
                </div>

                {erro && (
                    <p className="aviso aviso-erro" role="alert">
                        {erro}
                    </p>
                )}

                <button type="submit" className="botao botao-largo" disabled={enviando}>
                    {enviando ? 'Entrando…' : 'Entrar'}
                </button>
            </form>
        </section>
    )
}

export default Entrar