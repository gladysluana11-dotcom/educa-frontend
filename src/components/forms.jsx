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

export const Campo = ({ etiqueta, children }) => (
  <label className="block text-sm font-semibold">{etiqueta}<div className="mt-1 font-normal">{children}</div></label>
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
  useEffect(() => {
    if (q.trim().length < 2) { setRes([]); return }
    const t = setTimeout(() => api.get('/alumnos', { q }).then((r) => setRes(r.data)).catch(() => setRes([])), 300)
    return () => clearTimeout(t)
  }, [q])
  return (
    <div>
      <input className={`${campo} w-full`} placeholder="Buscar estudiante por apellido o DNI" value={q} onChange={(e) => setQ(e.target.value)} />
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
    </div>
  )
}
