import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, GraduationCap, ClipboardList, Wallet, Receipt, FileBarChart,
  LogOut, Menu, School, ExternalLink, Users, ShieldCheck, History, CalendarCheck,
  BookOpen, Megaphone, MessageSquareText, UserCircle,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useApi } from './ui.jsx'

const MENU = [
  {
    titulo: 'Académico-administrativo',
    opciones: [
      { ruta: '/sistema/estudiantes', texto: 'Alumnos', icono: GraduationCap, permiso: 'alumnos.ver', activa: '/sistema/estudiantes' },
      { ruta: '/sistema/matriculas', texto: 'Matrículas', icono: ClipboardList, permiso: 'matriculas.ver', activa: '/sistema/matriculas' },
    ],
  },
  {
    titulo: 'Tesorería',
    opciones: [
      { ruta: '/sistema/pagos/nuevo', texto: 'Registrar pago', icono: Receipt, permiso: 'pagos.registrar' },
      { ruta: '/sistema/pagos', texto: 'Pagos', icono: Receipt, permiso: 'pagos.ver', activa: '/sistema/pagos' },
      { ruta: '/sistema/pensiones?tab=deudas', texto: 'Deudas', icono: Wallet, permiso: 'deudas.ver' },
      { ruta: '/sistema/pensiones?tab=conceptos', texto: 'Conceptos de cobro', icono: Wallet, permiso: 'pensiones.gestionar' },
      { ruta: '/sistema/pensiones?tab=tarifas', texto: 'Tarifas', icono: Wallet, permiso: 'pensiones.gestionar' },
    ],
  },
  { titulo: 'Docencia', opciones: [
    { ruta: '/sistema/asistencia/alumnos', texto: 'Asistencia de alumnos', icono: CalendarCheck, permisos: ['asistencia.ver', 'asistencia.registrar'] },
    { ruta: '/sistema/asistencia/docentes', texto: 'Asistencia docente', icono: CalendarCheck, permiso: 'asistencia.docentes' },
    { ruta: '/sistema/asistencia/mi-asistencia', texto: 'Mi asistencia', icono: CalendarCheck, permiso: 'asistencia.marcar' },
    { ruta: '/sistema/avances', texto: 'Avance de unidades', icono: BookOpen, permisos: ['avance.ver', 'avance.registrar'], activa: '/sistema/avances' },
  ] },
  { titulo: 'Comunicación y reportes', opciones: [
    { ruta: '/sistema/comunicados', texto: 'Comunicados', icono: Megaphone, permiso: 'comunicados.gestionar' },
    { ruta: '/sistema/admisiones', texto: 'Solicitudes de admisión', icono: ClipboardList, permiso: 'web.gestionar' },
    { ruta: '/sistema/mensajes', texto: 'Mensajes de contacto', icono: MessageSquareText, permiso: 'web.gestionar' },
    { ruta: '/sistema/reportes', texto: 'Reportes', icono: FileBarChart, permiso: 'reportes.ver', activa: '/sistema/reportes' },
  ] },
  { titulo: 'Administración', opciones: [
    { ruta: '/sistema/configuracion/colegio', texto: 'Datos del colegio', icono: School, permiso: 'configuracion.gestionar' },
    { ruta: '/sistema/configuracion/anios', texto: 'Años escolares', icono: School, permiso: 'configuracion.gestionar' },
    { ruta: '/sistema/configuracion/estructura', texto: 'Grados y secciones', icono: School, permiso: 'configuracion.gestionar' },
    { ruta: '/sistema/configuracion/cursos', texto: 'Cursos', icono: School, permiso: 'configuracion.gestionar' },
    { ruta: '/sistema/configuracion/docentes', texto: 'Docentes', icono: School, permiso: 'configuracion.gestionar' },
    { ruta: '/sistema/configuracion/asignaciones', texto: 'Asignaciones', icono: School, permiso: 'configuracion.gestionar' },
    { ruta: '/sistema/usuarios', texto: 'Usuarios', icono: Users, permiso: 'usuarios.gestionar' },
    { ruta: '/sistema/roles', texto: 'Roles y permisos', icono: ShieldCheck, permiso: 'usuarios.gestionar' },
    { ruta: '/sistema/auditoria', texto: 'Auditoría', icono: History, permiso: 'auditoria.ver' },
  ] },
  { titulo: 'Sitio', opciones: [
    { ruta: 'https://', texto: 'Ver página web', icono: ExternalLink, externo: true },
  ] },
]

export default function Layout() {
  const { user, logout, puede } = useAuth()
  const [abierto, setAbierto] = useState(false)
  const location = useLocation()
  const { data: catalogos } = useApi('/catalogos')
  const titulo = location.pathname === '/sistema' ? 'Inicio'
    : location.pathname.includes('/estudiantes') ? 'Alumnos'
      : location.pathname.includes('/matriculas') ? 'Matrículas'
        : location.pathname.includes('/pagos') ? 'Pagos'
          : location.pathname.includes('/pensiones') ? 'Pensiones'
            : location.pathname.includes('/configuracion') ? 'Configuración'
              : location.pathname.includes('/usuarios') ? 'Usuarios'
                : location.pathname.includes('/roles') ? 'Roles y permisos'
                  : location.pathname.includes('/asistencia') ? 'Asistencia'
                    : location.pathname.includes('/avances') ? 'Avance de unidades'
                      : location.pathname.includes('/comunicados') ? 'Comunicados'
                        : location.pathname.includes('/reportes') ? 'Reportes'
                          : location.pathname.includes('/perfil') ? 'Mi perfil'
                            : 'Gestión escolar'
  const grupos = MENU.map((grupo) => ({
    ...grupo,
    opciones: grupo.opciones.filter((opcion) => opcion.permiso
      ? puede(opcion.permiso)
      : opcion.permisos
        ? opcion.permisos.some((permiso) => puede(permiso))
        : true),
  })).filter((grupo) => grupo.opciones.length > 0)

  return (
    <div className="min-h-screen lg:flex">
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-[240px] flex-col bg-sidebar text-white transition-transform lg:static lg:translate-x-0 ${abierto ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 px-6 py-6">
          <span className="grid size-10 place-items-center rounded-xl bg-brand"><School size={22} /></span>
          <div className="leading-tight">
            <p className="text-lg font-extrabold tracking-wide">SGE</p>
            <p className="text-xs text-blue-200/80">{catalogos?.anio_activo?.anio ? `Año escolar ${catalogos.anio_activo.anio}` : 'Gestión escolar'}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto px-3 pb-4" aria-label="Principal">
          {puede('dashboard.ver') && (
            <NavLink to="/sistema" end onClick={() => setAbierto(false)}
              className={({ isActive }) => `flex items-center gap-3 border-l-[3px] px-4 py-2.5 text-sm font-semibold transition-colors ${isActive ? 'border-[#e9a23b] bg-[#284b7a] text-white' : 'border-transparent text-blue-100/90 hover:bg-[#284b7a] hover:text-white'}`}>
              <LayoutDashboard size={18} /> Inicio
            </NavLink>
          )}
          {grupos.map((grupo) => (
            <div key={grupo.titulo} className="space-y-1">
              <p className="px-4 pt-2 text-[11px] font-bold uppercase tracking-[0.05em] text-[#e9a23b]">{grupo.titulo}</p>
              {grupo.opciones.map(({ ruta, texto, icono: Icono, activa, externo }) => {
                if (externo) return (
                  <a key={texto} href="/" target="_blank" rel="noreferrer" onClick={() => setAbierto(false)}
                    className="flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold text-blue-100/90 transition-colors hover:bg-[#284b7a] hover:text-white">
                    <Icono size={18} />{texto}
                  </a>
                )
                const path = ruta.split('?')[0]
                const isActive = ruta.includes('?')
                  ? `${location.pathname}${location.search}` === ruta
                  : activa
                  ? location.pathname === activa || location.pathname.startsWith(`${activa}/`)
                  : location.pathname === path
                return (
                  <NavLink key={ruta} to={ruta} end onClick={() => setAbierto(false)}
                    className={() => `flex items-center gap-3 border-l-[3px] px-4 py-2.5 text-sm font-semibold transition-colors ${isActive ? 'border-[#e9a23b] bg-[#284b7a] text-white' : 'border-transparent text-blue-100/90 hover:bg-[#284b7a] hover:text-white'}`}>
                    <Icono size={18} />{texto}
                  </NavLink>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="truncate text-sm font-semibold">{user.nombre}</p>
          <p className="mb-3 text-xs text-blue-200/70">{user.rol}</p>
          <Link to="/sistema/perfil" onClick={() => setAbierto(false)} className="mb-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-blue-100/90 hover:bg-[#284b7a] hover:text-white">
            <UserCircle size={16} /> Mi perfil
          </Link>
          <button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-blue-100/90 hover:bg-[#284b7a] hover:text-white">
            <LogOut size={16} /> Cerrar sesión
          </button>
        </div>
      </aside>
      {abierto && <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setAbierto(false)} />}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#dde3ea] bg-white px-5 py-3">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setAbierto(true)} aria-label="Abrir menú"><Menu /></button>
            <h1 className="text-lg font-bold text-navy-900">{titulo}</h1>
          </div>
          <span className="text-right text-sm text-muted">{user.nombre} · {user.rol} <span className="ml-2 hidden rounded-full bg-[#eef2f7] px-2 py-1 text-xs font-semibold text-navy-800 sm:inline">{catalogos?.anio_activo?.anio ? `Año escolar ${catalogos.anio_activo.anio}` : 'Sin año activo'}</span></span>
        </header>
        <main className="mx-auto max-w-7xl p-5 lg:p-8"><Outlet /></main>
      </div>
    </div>
  )
}
