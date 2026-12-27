import { Navigate, Outlet } from 'react-router-dom'
import { lerToken } from '../sessao.js'

function RotaProtegida() {
    return lerToken() ? <Outlet /> : <Navigate to="/entrar" replace />
}

export default RotaProtegida