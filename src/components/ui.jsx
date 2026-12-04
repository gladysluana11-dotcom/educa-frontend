import { useEffect, useState, useCallback } from 'react'
import { api } from '../lib/api.js'

export const Card = ({ className = '', children }) => (
  <section className={`rounded-lg border border-[#dde3ea] bg-white p-4 ${className}`}>{children}</section>
)

const TONOS = {
  ok: 'bg-green-50 text-green-700', warn: 'bg-amber-50 text-amber-700', bad: 'bg-red-50 text-red-700',
  info: 'bg-blue-50 text-blue-700', gris: 'bg-slate-100 text-slate-600',
}
const ESTADOS = {
  confirmada: 'ok', pagada: 'ok', registrado: 'ok', activo: 'ok', presente: 'ok',
  pendiente: 'warn', parcial: 'warn', pre_matricula: 'warn',
  vencida: 'bad', anulado: 'bad', anulada: 'bad', retirada: 'gris', inactivo: 'gris',
}
export const Badge = ({ estado, tono }) => (
  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONOS[tono || ESTADOS[estado] || 'info']}`}>
    {String(estado ?? '').replace('_', '-')}
  </span>
)

export const Cargando = () => <p className="p-6 text-sm text-muted">Cargando…</p>
export const ErrorMsg = ({ error }) => error && (
  <p role="alert" className="rounded-lg border border-[#f5c2c0] bg-[#fdecea] px-4 py-3 text-sm text-[#c62828]">{error.message || String(error)}</p>
)

/** Carga un endpoint y expone {data, meta, error, cargando, recargar}. */
export function useApi(path, params) {
  const [estado, setEstado] = useState({ data: null, meta: null, error: null, cargando: true })
  const clave = JSON.stringify(params || {})
  const cargar = useCallback(() => {
    setEstado((s) => ({ ...s, cargando: true, error: null }))
    api.get(path, params).then((r) => setEstado({ data: r.data, meta: r.meta, error: null, cargando: false }))
      .catch((error) => setEstado({ data: null, meta: null, error, cargando: false }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, clave])
  useEffect(() => {
    cargar()
    window.addEventListener('sge:catalogos:actualizar', cargar)
    return () => window.removeEventListener('sge:catalogos:actualizar', cargar)
  }, [cargar])
  return { ...estado, recargar: cargar }
}

export function Tabla({ columnas, filas, vacio = 'Sin resultados.' }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-muted">
            {columnas.map((c) => <th key={c.titulo} className={`px-3 py-2.5 font-semibold ${c.derecha ? 'text-right' : ''}`}>{c.titulo}</th>)}
          </tr>
        </thead>
        <tbody>
          {filas.map((f, i) => (
            <tr key={f.id ?? i} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
              {columnas.map((c) => <td key={c.titulo} className={`px-3 py-2.5 ${c.derecha ? 'text-right tabular-nums' : ''}`}>{c.render(f)}</td>)}
            </tr>
          ))}
          {!filas.length && <tr><td colSpan={columnas.length} className="px-3 py-8 text-center text-muted">{vacio}</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

export const Paginacion = ({ meta, onPagina }) => meta && meta.ultima_pagina > 1 && (
  <div className="flex items-center justify-between pt-4 text-sm text-muted">
    <span>{meta.total} registros · página {meta.pagina} de {meta.ultima_pagina}</span>
    <div className="flex gap-2">
      <button disabled={meta.pagina <= 1} onClick={() => onPagina(meta.pagina - 1)} className="rounded-lg px-3 py-1.5 ring-1 ring-slate-200 enabled:hover:bg-slate-50 disabled:opacity-40">Anterior</button>
      <button disabled={meta.pagina >= meta.ultima_pagina} onClick={() => onPagina(meta.pagina + 1)} className="rounded-lg px-3 py-1.5 ring-1 ring-slate-200 enabled:hover:bg-slate-50 disabled:opacity-40">Siguiente</button>
    </div>
  </div>
)

export const campo = 'rounded-md border border-[#c5ced8] bg-white px-3 py-2 text-sm focus:border-[#284b7a] focus:ring-2 focus:ring-[#9cc0ef]'

/** Página de listado genérica: título, filtros opcionales, tabla paginada. */
export function ListaPagina({ titulo, ruta, columnas, filtros, acciones, buscar = true }) {
  const [q, setQ] = useState('')
  const [extra, setExtra] = useState({})
  const [pagina, setPagina] = useState(1)
  const { data, meta, error, cargando, recargar } = useApi(ruta, { q, page: pagina, ...extra })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">{titulo}</h1>
        {acciones}
      </div>
      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          {buscar && <input className={`${campo} w-64`} placeholder="Buscar por apellido o DNI" value={q} onChange={(e) => { setQ(e.target.value); setPagina(1) }} />}
          {filtros?.({ extra, set: (v) => { setExtra({ ...extra, ...v }); setPagina(1) } })}
        </div>
        <ErrorMsg error={error} />
        {cargando && !data ? <Cargando /> : <Tabla columnas={columnas(recargar)} filas={data || []} />}
        <Paginacion meta={meta} onPagina={setPagina} />
      </Card>
    </div>
  )
}
