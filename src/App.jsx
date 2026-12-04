import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import Layout from './components/Layout.jsx'
import PublicLayout from './components/PublicLayout.jsx'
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
import PagoDetalle from './pages/PagoDetalle.jsx'
import EstadoCuenta from './pages/EstadoCuenta.jsx'
import AlumnoFormulario from './pages/AlumnoFormulario.jsx'
import AlumnoDetalle from './pages/AlumnoDetalle.jsx'
import MatriculaDetalle from './pages/MatriculaDetalle.jsx'
import {
  AniosEscolares, Asignaciones, Cursos, DatosColegio, Docentes, EstructuraAcademica,
} from './pages/Configuracion.jsx'
import { Auditoria, RolesPermisos, Usuarios } from './pages/Seguridad.jsx'
import {
  AsistenciaAlumnos, AsistenciaDocentes, AvanceDetalle, Avances, MiAsistencia,
} from './pages/Academico.jsx'
import {
  Admisiones, ComunicadosGestion, MensajesContacto,
} from './pages/Comunicacion.jsx'
import Perfil from './pages/Perfil.jsx'
import {
  Admision, Comunicados, ComunicadoDetalle, Contacto, Inicio, Niveles, Nosotros,
} from './pages/PublicPages.jsx'

function RequireAuth() {
  const { user, cargando } = useAuth()
  if (cargando) return <Cargando />
  return user ? <Outlet /> : <Navigate to="/login" replace />
}

function LoginRoute() {
  const { user, cargando } = useAuth()
  if (cargando) return <Cargando />
  return user ? <Navigate to="/sistema" replace /> : <Login />
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Inicio />} />
        <Route path="nosotros" element={<Nosotros />} />
        <Route path="niveles" element={<Niveles />} />
        <Route path="comunicados" element={<Comunicados />} />
        <Route path="comunicados/:id" element={<ComunicadoDetalle />} />
        <Route path="admision" element={<Admision />} />
        <Route path="contacto" element={<Contacto />} />
      </Route>
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/sistema" element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="estudiantes" element={<Estudiantes />} />
          <Route path="estudiantes/nuevo" element={<AlumnoFormulario />} />
          <Route path="estudiantes/:id/editar" element={<AlumnoFormulario />} />
          <Route path="estudiantes/:id" element={<AlumnoDetalle />} />
          <Route path="estudiantes/:id/cuenta" element={<EstadoCuenta />} />
          <Route path="matriculas" element={<Matriculas />} />
          <Route path="matriculas/nueva" element={<NuevaMatricula />} />
          <Route path="matriculas/:id" element={<MatriculaDetalle />} />
          <Route path="pensiones" element={<Pensiones />} />
          <Route path="configuracion/colegio" element={<DatosColegio />} />
          <Route path="configuracion/anios" element={<AniosEscolares />} />
          <Route path="configuracion/estructura" element={<EstructuraAcademica />} />
          <Route path="configuracion/cursos" element={<Cursos />} />
          <Route path="configuracion/docentes" element={<Docentes />} />
          <Route path="configuracion/asignaciones" element={<Asignaciones />} />
          <Route path="usuarios" element={<Usuarios />} />
          <Route path="roles" element={<RolesPermisos />} />
          <Route path="auditoria" element={<Auditoria />} />
          <Route path="asistencia/alumnos" element={<AsistenciaAlumnos />} />
          <Route path="asistencia/docentes" element={<AsistenciaDocentes />} />
          <Route path="asistencia/mi-asistencia" element={<MiAsistencia />} />
          <Route path="avances" element={<Avances />} />
          <Route path="avances/:id" element={<AvanceDetalle />} />
          <Route path="comunicados" element={<ComunicadosGestion />} />
          <Route path="admisiones" element={<Admisiones />} />
          <Route path="mensajes" element={<MensajesContacto />} />
          <Route path="perfil" element={<Perfil />} />
          <Route path="pagos" element={<Pagos />} />
          <Route path="pagos/nuevo" element={<RegistrarPago />} />
          <Route path="pagos/:id" element={<PagoDetalle />} />
          <Route path="reportes" element={<Reportes />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
