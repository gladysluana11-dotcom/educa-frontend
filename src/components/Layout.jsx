import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, GraduationCap, ClipboardList, Wallet, Receipt, FileBarChart, LogOut, Menu, School } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const MENU = [
  { a: '/sistema', t: 'Dashboard', i: LayoutDashboard, p: ['dashboard.ver'] },
  { a: '/sistema/estudiantes', t: 'Estudiantes', i: GraduationCap, p: ['alumnos.ver'] },
  { a: '/sistema/matriculas', t: 'Matrículas', i: ClipboardList, p: ['matriculas.ver'] },
  { a: '/sistema/pensiones', t: 'Pensiones', i: Wallet, p: ['pensiones.gestionar', 'deudas.ver'] },
  { a: '/sistema/pagos', t: 'Pagos y comprobantes', i: Receipt, p: ['pagos.ver'] },
  { a: '/sistema/reportes', t: 'Reportes', i: FileBarChart, p: ['reportes.ver'] },
]

export default function Layout() {
  const { user, logout, puede } = useAuth()
  const [abierto, setAbierto] = useState(false)

  return (
    <div className="min-h-screen lg:flex">
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-sidebar text-white transition-transform lg:static lg:translate-x-0 ${abierto ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 px-6 py-6">
          <span className="grid size-10 place-items-center rounded-xl bg-brand"><School size={22} /></span>
          <div className="leading-tight">
            <p className="text-lg font-extrabold tracking-wide">SGE</p>
            <p className="text-xs text-blue-200/80">Gestión escolar</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3" aria-label="Principal">
          {MENU.filter((m) => puede(...m.p)).map(({ a, t, i: Icono }) => (
            <NavLink key={a} to={a} end={a === '/sistema'} onClick={() => setAbierto(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${isActive ? 'bg-activo text-white shadow-lg shadow-blue-900/40' : 'text-blue-100/80 hover:bg-navy-800 hover:text-white'}`}>
              <Icono size={18} /> {t}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="truncate text-sm font-semibold">{user.nombre}</p>
          <p className="mb-3 text-xs text-blue-200/70">{user.rol}</p>
          <button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-blue-100/80 hover:bg-navy-800 hover:text-white">
            <LogOut size={16} /> Cerrar sesión
          </button>
        </div>
      </aside>
      {abierto && <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setAbierto(false)} />}

      <div className="min-w-0 flex-1">
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-5 py-3 lg:hidden">
          <button onClick={() => setAbierto(true)} aria-label="Abrir menú"><Menu /></button>
          <span className="font-extrabold">SGE</span>
        </header>
        <main className="mx-auto max-w-7xl p-5 lg:p-8"><Outlet /></main>
      </div>
    </div>
  )
}
