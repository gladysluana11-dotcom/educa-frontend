import { useEffect, useState, useCallback, useRef } from 'react'
import { api } from '../lib/api.js'

export const Card = ({ className = '', children }) => (
  <section className={`rounded-lg border border-[#dde3ea] bg-white p-4 ${className}`}>{children}</section>
)

const TONOS = {
  ok: 'bg-[#e3f4e4] text-[#2e7d32]', warn: 'bg-[#fff3e0] text-[#b26a00]', bad: 'bg-[#fdecea] text-[#c62828]',
  info: 'bg-[#e3f0fd] text-[#1565c0]', gris: 'bg-[#e3e8ef] text-[#3b4a5a]',
}
const ESTADOS = {
  confirmada: 'ok', pagada: 'ok', registrado: 'ok', activo: 'ok', presente: 'ok',
  puntual: 'ok', culminada: 'ok', aceptada: 'ok',
  pendiente: 'warn', parcial: 'warn', pre_matricula: 'warn', tarde: 'warn', tardanza: 'warn',
  en_proceso: 'warn', nueva: 'warn', planificado: 'warn',
  vencida: 'bad', anulado: 'bad', anulada: 'bad', falta: 'bad', retirado: 'bad',
  rechazada: 'bad', cerrado: 'bad', retirada: 'bad', inactivo: 'gris',
  justificada: 'info', contactada: 'info', egresado: 'info',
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
  const solicitud = useRef(0)
  const clave = JSON.stringify(params || {})
  const cargar = useCallback(() => {
    const idSolicitud = ++solicitud.current
    setEstado((s) => ({ ...s, cargando: true, error: null }))
    api.get(path, params).then((r) => {
      if (idSolicitud === solicitud.current) setEstado({ data: r.data, meta: r.meta, error: null, cargando: false })
    }).catch((error) => {
      if (idSolicitud === solicitud.current) setEstado({ data: null, meta: null, error, cargando: false })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, clave])
  useEffect(() => {
    cargar()
    window.addEventListener('sge:catalogos:actualizar', cargar)
    return () => {
      solicitud.current += 1
      window.removeEventListener('sge:catalogos:actualizar', cargar)
    }
  }, [cargar])
  return { ...estado, recargar: cargar }
}

export function useDebouncedValue(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debouncedValue
}

export function Tabla({ columnas, filas, vacio = 'Sin resultados.' }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[#dde3ea] bg-[#eef2f7] text-navy-900">
            {columnas.map((c) => <th key={c.titulo} className={`px-3 py-2.5 text-xs font-semibold uppercase ${c.derecha ? 'text-right' : ''}`}>{c.titulo}</th>)}
          </tr>
        </thead>
        <tbody>
          {filas.map((f, i) => (
            <tr key={f.id ?? i} className="border-b border-[#dde3ea] last:border-0 hover:bg-[#fafbfd]">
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
  const qDebounced = useDebouncedValue(q)
  const [extra, setExtra] = useState({})
  const [pagina, setPagina] = useState(1)
  const { data, meta, error, cargando, recargar } = useApi(ruta, { q: qDebounced, page: pagina, ...extra })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">{titulo}</h1>
        {acciones}
      </div>
      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          {buscar && <label>
            <span className="sr-only">Buscar por apellido o DNI</span>
            <input className={`${campo} w-64`} placeholder="Buscar por apellido o DNI" value={q} onChange={(e) => { setQ(e.target.value); setPagina(1) }} />
          </label>}
          {buscar && (q !== qDebounced || (cargando && qDebounced)) && <span role="status" className="self-center text-xs text-muted">Buscando…</span>}
          {filtros?.({ extra, set: (v) => { setExtra({ ...extra, ...v }); setPagina(1) } })}
        </div>
        <ErrorMsg error={error} />
        {cargando && !data ? <Cargando /> : <Tabla columnas={columnas(recargar)} filas={data || []} />}
        <Paginacion meta={meta} onPagina={setPagina} />
      </Card>
    </div>
  )
}
