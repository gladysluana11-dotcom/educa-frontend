import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import Layout from './components/Layout.jsx'
import { Cargando } from './components/ui.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Estudiantes from './pages/Estudiantes.jsx'
import Matriculas from './pages/Matriculas.jsx'
import Pensiones from './pages/Pensiones.jsx'
import Pagos from './pages/Pagos.jsx'
import Reportes from './pages/Reportes.jsx'
import NuevaMatricula from './pages/NuevaMatricula.jsx'
import RegistrarPago from './pages/RegistrarPago.jsx'
import EstadoCuenta from './pages/EstadoCuenta.jsx'

export default function App() {
  const { user, cargando } = useAuth()
  if (cargando) return <Cargando />
  if (!user) return <Routes><Route path="*" element={<Login />} /></Routes>

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="estudiantes" element={<Estudiantes />} />
        <Route path="estudiantes/:id/cuenta" element={<EstadoCuenta />} />
        <Route path="matriculas" element={<Matriculas />} />
        <Route path="matriculas/nueva" element={<NuevaMatricula />} />
        <Route path="pensiones" element={<Pensiones />} />
        <Route path="pagos" element={<Pagos />} />
        <Route path="pagos/nuevo" element={<RegistrarPago />} />
        <Route path="reportes" element={<Reportes />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
