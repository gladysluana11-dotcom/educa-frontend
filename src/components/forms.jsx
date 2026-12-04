import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { campo } from './ui.jsx'

export function Modal({ titulo, onClose, children }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-navy-900/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={titulo} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-4 text-lg font-bold">{titulo}</h2>
        {children}
      </div>
    </div>
  )
}

export const Campo = ({ etiqueta, children, error, ayuda, requerido = false }) => (
  <div>
    <label className="block text-xs font-semibold text-[#607080]">{etiqueta}{requerido && <span aria-hidden="true"> *</span>}<div className="mt-1 font-normal">{children}</div></label>
    {ayuda && <p className="mt-1 text-xs text-muted">{ayuda}</p>}
    {error && <p role="alert" className="mt-1 text-xs font-medium text-[#c62828]">{error}</p>}
  </div>
)

export const BtnPrimario = ({ className = '', ...p }) => (
  <button {...p} className={`rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60 ${className}`} />
)
export const BtnSec = ({ className = '', ...p }) => (
  <button type="button" {...p} className={`rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-slate-300 hover:bg-slate-50 ${className}`} />
)

/** Busca estudiantes por apellido, nombre o DNI y devuelve el elegido. */
export function AlumnoPicker({ onSelect }) {
  const [q, setQ] = useState('')
  const [res, setRes] = useState([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)
  useEffect(() => {
    let active = true
    setCargando(false)
    if (q.trim().length < 2) { setRes([]); setError(null); setCargando(false); return undefined }
    const timer = setTimeout(async () => {
      setCargando(true)
      setError(null)
      try {
        const response = await api.get('/alumnos', { q: q.trim() })
        if (active) setRes(response.data)
      } catch (requestError) {
        if (active) { setRes([]); setError(requestError) }
      } finally {
        if (active) setCargando(false)
      }
    }, 300)
    return () => { active = false; clearTimeout(timer) }
  }, [q])
  return (
    <div>
      <input className={`${campo} w-full`} placeholder="Buscar estudiante por apellido o DNI" value={q} onChange={(e) => setQ(e.target.value)} />
      {cargando && <p role="status" className="mt-1 text-xs text-muted">Buscando estudiantes…</p>}
      {error && <p role="alert" className="mt-1 text-xs text-[#c62828]">{error.message}</p>}
      {res.length > 0 && (
        <ul className="mt-2 divide-y divide-slate-100 rounded-lg ring-1 ring-slate-200">
          {res.map((a) => (
            <li key={a.id}>
              <button type="button" onClick={() => onSelect(a)} className="flex w-full justify-between px-3 py-2 text-left text-sm hover:bg-slate-50">
                <span className="font-semibold">{a.nombre}</span><span className="text-muted">{a.dni}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!cargando && !error && q.trim().length >= 2 && !res.length && <p className="mt-1 text-xs text-muted">Sin resultados.</p>}
    </div>
  )
}
