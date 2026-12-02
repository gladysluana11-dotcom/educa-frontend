import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Menu, School, X } from 'lucide-react'
import { api } from '../lib/api.js'

const enlaces = [
  ['/nosotros', 'Nosotros'],
  ['/niveles', 'Niveles'],
  ['/comunicados', 'Comunicados'],
  ['/admision', 'Admisión'],
  ['/contacto', 'Contacto'],
]

export default function PublicLayout() {
  const [colegio, setColegio] = useState(null)
  const [error, setError] = useState(null)
  const [menuAbierto, setMenuAbierto] = useState(false)

  useEffect(() => {
    const cargar = () => api.get('/publico/colegio')
      .then((r) => { setColegio(r.data); setError(null) })
      .catch(setError)
    cargar()
    window.addEventListener('sge:catalogos:actualizar', cargar)
    return () => window.removeEventListener('sge:catalogos:actualizar', cargar)
  }, [])

  const cerrarMenu = () => setMenuAbierto(false)

  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3" aria-label="Navegación principal">
          <Link to="/" onClick={cerrarMenu} className="flex items-center gap-3 text-navy-900">
            <span className="grid size-11 place-items-center rounded-xl bg-sidebar text-white"><School size={23} /></span>
            <span className="max-w-[13rem] truncate text-sm font-extrabold sm:text-base">{colegio?.nombre || 'Colegio Salesian Innova'}</span>
          </Link>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg border border-slate-200 text-navy-900 md:hidden"
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuAbierto}
            onClick={() => setMenuAbierto(!menuAbierto)}
          >
            {menuAbierto ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className={`${menuAbierto ? 'flex' : 'hidden'} w-full flex-col gap-1 pb-2 md:flex md:w-auto md:flex-row md:items-center md:gap-1 md:pb-0`}>
            {enlaces.map(([ruta, texto]) => (
              <NavLink
                key={ruta}
                to={ruta}
                onClick={cerrarMenu}
                className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? 'bg-blue-50 text-brand' : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'}`}
              >
                {texto}
              </NavLink>
            ))}
            <Link
              to="/login"
              onClick={cerrarMenu}
              className="mt-1 rounded-lg bg-activo px-4 py-2.5 text-center text-sm font-bold text-white shadow-sm hover:brightness-95 md:ml-2 md:mt-0"
            >
              Intranet
            </Link>
          </div>
        </nav>
      </header>

      {error && (
        <div className="mx-auto max-w-7xl px-5 pt-4">
          <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            No se pudieron cargar los datos institucionales. {error.message}
          </p>
        </div>
      )}
      <main className="min-h-[65vh]"><Outlet context={{ colegio }} /></main>

      <footer className="bg-sidebar text-blue-100">
        <div className="mx-auto max-w-7xl px-5 py-9">
          <p className="text-sm leading-6">
            <strong className="text-white">{colegio?.nombre || 'Colegio Salesian Innova'}</strong>
            {' · '}{colegio?.direccion || 'Dirección por confirmar'}{colegio?.distrito ? `, ${colegio.distrito}` : ''}
            {' · '}{colegio?.telefono || 'Teléfono por confirmar'}{' · '}{colegio?.email || 'Correo por confirmar'}
          </p>
          <p className="mt-3 text-sm text-blue-200/75">Apoderados: descarguen la app móvil del colegio para consultar pagos, asistencia y comunicados.</p>
        </div>
      </footer>
    </div>
  )
}
