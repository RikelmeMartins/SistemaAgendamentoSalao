import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { api, mensagemDeErro } from '../api.js'
import { apagarToken } from '../sessao.js'

function Painel() {
    const navigate = useNavigate()
    const [nome, setNome] = useState('')
    const [erro, setErro] = useState('')

    useEffect(() => {
        let ativo = true
        api
            .get('/admin/eu')
            .then((resposta) => {
                if (ativo) setNome(resposta.data.nome)
            })
            .catch((e) => {
                if (ativo) setErro(mensagemDeErro(e))
            })
        return () => {
            ativo = false
        }
    }, [])

    function sair() {
        apagarToken()
        navigate('/entrar', { replace: true })
    }

    return (
        <>
            <div className="painel-topo">
                <h1>Painel</h1>
                <button type="button" className="botao botao-secundario" onClick={sair}>
                    Sair
                </button>
            </div>

            {erro && (
                <p className="aviso aviso-erro" role="alert">
                    {erro}
                </p>
            )}
            {nome && <p className="texto-suave">Olá, {nome}!</p>}

            <nav className="painel-menu" aria-label="Menu do painel">
                <NavLink to="/painel" end>
                    Agenda
                </NavLink>
                <NavLink to="/painel/servicos">Serviços</NavLink>
                <NavLink to="/painel/expediente">Expediente</NavLink>
                <NavLink to="/painel/folgas">Folgas</NavLink>
                <NavLink to="/painel/relatorio">Relatório</NavLink>
            </nav>

            <Outlet />
        </>
    )
}

export default Painel