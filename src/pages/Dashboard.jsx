import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, ClipboardList, Plus, Wallet } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Card, Cargando, ErrorMsg, useApi } from '../components/ui.jsx'
import { api, soles } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'

function Kpi({ titulo, valor, detalle }) {
  return (
    <Card className="min-w-0 border-l-4 border-l-[#e9a23b]">
      <p className="text-xs text-muted">{titulo}</p>
      <p className="mt-1 truncate text-2xl font-bold tabular-nums text-navy-900">{valor}</p>
      {detalle && <p className="mt-1 truncate text-xs text-muted">{detalle}</p>}
    </Card>
  )
}

const saludo = () => {
  const hora = new Date().getHours()
  return hora < 12 ? 'Buen día' : hora < 19 ? 'Buenas tardes' : 'Buenas noches'
}

export default function Dashboard() {
  const { user, puede } = useAuth()
  const tieneDashboard = puede('dashboard.ver')
  const puedeMarcar = Boolean(user?.docente_id) && puede('asistencia.marcar')
  const { data: d, error, cargando } = useApi(tieneDashboard ? '/dashboard' : '/catalogos')
  const { data: colegio } = useApi('/publico/colegio')
  const { data: comunicados, error: errorComunicados, cargando: cargandoComunicados } = useApi(tieneDashboard ? '/comunicados' : '/catalogos')
  const { data: asistencia, error: errorAsistencia, cargando: cargandoAsistencia, recargar: recargarAsistencia } = useApi(
    user?.docente_id ? '/docente/mi-asistencia' : '/catalogos',
  )
  const [marcando, setMarcando] = useState(false)
  const [errorMarca, setErrorMarca] = useState(null)

  const marcar = async (tipo) => {
    setMarcando(true)
    setErrorMarca(null)
    try {
      await api.post('/asistencia/marcar', { tipo })
      await recargarAsistencia()
    } catch (requestError) {
      setErrorMarca(requestError)
    } finally {
      setMarcando(false)
    }
  }

  if (cargando && tieneDashboard) return <Cargando />
  if (error && tieneDashboard) return <ErrorMsg error={error} />

  const miAsistencia = asistencia?.hoy
  const dona = d ? [
    { nombre: 'Pagado', valor: d.pensiones.pagado, color: '#2e7d32' },
    { nombre: 'Por vencer', valor: d.pensiones.por_vencer, color: '#e9a23b' },
    { nombre: 'Vencido', valor: d.pensiones.vencido, color: '#c62828' },
  ] : []
  const totalPensiones = dona.reduce((suma, item) => suma + item.valor, 0)
  const maxIngreso = Math.max(1, ...(d?.ingresos_mensuales || []).map((fila) => fila.total))
  const fechaActual = new Date().toLocaleDateString('es-PE', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  return (
    <div className="space-y-4">
      <section className="relative isolate flex min-h-[140px] items-center justify-between gap-4 overflow-hidden rounded-lg bg-[#43546a] px-5 py-5 text-white sm:px-7">
        <img src="/img/campus.webp" width="1920" height="1080" alt="" aria-hidden="true"
          loading="eager" fetchPriority="high" decoding="async" className="absolute inset-0 -z-20 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-[#26384f]/65" aria-hidden="true" />
        <div>
          {d?.anio_escolar && <p className="text-xs font-semibold uppercase tracking-wide text-white/85">Año escolar {d.anio_escolar}</p>}
          <h2 className="mt-1 text-2xl font-bold">{saludo()}, {user.nombre.split(' ')[0]}</h2>
          <p className="mt-1 text-sm text-white/90">{colegio?.nombre || 'Gestión escolar'} · {fechaActual}</p>
          {tieneDashboard && (
            <div className="mt-3 flex flex-wrap gap-2">
              {puede('alumnos.gestionar') && <Link to="/sistema/estudiantes/nuevo" className="inline-flex items-center gap-1 rounded-md bg-white px-3 py-1.5 text-xs font-bold text-navy-900"><Plus size={14} /> Nuevo alumno</Link>}
              {puede('matriculas.gestionar') && <Link to="/sistema/matriculas/nueva" className="inline-flex items-center gap-1 rounded-md border border-white/70 px-3 py-1.5 text-xs font-semibold text-white"><ClipboardList size={14} /> Nueva matrícula</Link>}
              {puede('pagos.registrar') && <Link to="/sistema/pagos/nuevo" className="inline-flex items-center gap-1 rounded-md border border-white/70 px-3 py-1.5 text-xs font-semibold text-white"><Wallet size={14} /> Registrar pago</Link>}
            </div>
          )}
        </div>
        <p className="hidden shrink-0 items-center gap-2 rounded-md bg-black/20 px-3 py-2 text-xs font-semibold sm:flex"><CalendarDays size={15} />{fechaActual}</p>
      </section>

      {puedeMarcar && (
        <Card>
          <h2 className="font-bold text-navy-900">Mi asistencia de hoy</h2>
          {errorAsistencia ? <ErrorMsg error={errorAsistencia} /> : miAsistencia?.entrada ? (
            <p className="mt-2 text-sm">Entrada: <strong>{miAsistencia.entrada}</strong>
              <span className="ml-2 rounded-full bg-[#e8f5e9] px-2 py-0.5 text-xs font-semibold text-[#2e7d32]">{miAsistencia.estado}</span>
              {miAsistencia.salida && <> · Salida: <strong>{miAsistencia.salida}</strong></>}
            </p>
          ) : <p className="mt-2 text-sm text-muted">{cargandoAsistencia ? 'Cargando asistencia…' : 'Aún no registra su entrada.'}</p>}
          <ErrorMsg error={errorMarca} />
          <div className="mt-3 flex flex-wrap gap-2">
            {!miAsistencia?.entrada && <button disabled={marcando} onClick={() => marcar('entrada')} className="rounded-md bg-[#2e7d32] px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">Marcar entrada</button>}
            {miAsistencia?.entrada && !miAsistencia.salida && <button disabled={marcando} onClick={() => marcar('salida')} className="rounded-md bg-brand px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">Marcar salida</button>}
            {puede('asistencia.registrar') && <Link to="/sistema/asistencia/alumnos" className="rounded-md border border-[#c5ced8] px-3 py-2 text-sm font-semibold">Tomar asistencia de alumnos</Link>}
            {puede('avance.registrar') && <Link to="/sistema/avances" className="rounded-md border border-[#c5ced8] px-3 py-2 text-sm font-semibold">Registrar avance</Link>}
          </div>
        </Card>
      )}

      {d ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi titulo="Alumnos activos" valor={d.alumnos_activos} />
            <Kpi titulo={`Matriculados ${d.anio_escolar || ''}`} valor={d.matriculados} detalle={`${d.prematriculas} prematrículas`} />
            <Kpi titulo="Ingresos del mes" valor={soles(d.ingresos_mes)} detalle={`Hoy: ${soles(d.ingresos_hoy)}`} />
            <Kpi titulo="Deuda vencida" valor={soles(d.deuda_vencida)} detalle={`${d.alumnos_con_deuda} alumnos con deuda`} />
            <Kpi titulo="Asistencia de alumnos hoy" valor={d.asistencia_hoy_pct == null ? '—' : `${d.asistencia_hoy_pct} %`} />
            <Kpi titulo="Docentes que marcaron hoy" valor={`${d.docentes_marcaron_hoy} / ${d.docentes_activos}`} />
            <Kpi titulo="Unidades didácticas retrasadas" valor={d.unidades_retrasadas} />
            <Kpi titulo="Año escolar activo" valor={d.anio_escolar || '—'} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <h2 className="mb-3 font-bold text-navy-900">Ingresos por mes {new Date().getFullYear()}</h2>
              <div className="space-y-2">
                {d.ingresos_mensuales.map((fila) => (
                  <div key={fila.mes} className="grid grid-cols-[48px_1fr_90px] items-center gap-2 text-xs">
                    <span className="text-muted">{fila.mes.slice(0, 3)}</span>
                    <div className="h-2 overflow-hidden rounded bg-[#e3e8ef]">
                      <div className="h-full rounded bg-[#284b7a]" style={{ width: `${fila.total * 100 / maxIngreso}%` }} />
                    </div>
                    <span className="text-right tabular-nums">{soles(fila.total)}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h2 className="mb-2 font-bold text-navy-900">Control de pensiones</h2>
              <div className="relative h-48">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={dona} dataKey="valor" nameKey="nombre" innerRadius={56} outerRadius={76} paddingAngle={totalPensiones ? 2 : 0} stroke="none">
                      {dona.map((item) => <Cell key={item.nombre} fill={totalPensiones ? item.color : '#e3e8ef'} />)}
                    </Pie>
                    <Tooltip formatter={(valor) => soles(valor)} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                  <div><p className="text-xs text-muted">Total del año</p><p className="font-bold">{soles(totalPensiones)}</p></div>
                </div>
              </div>
              <ul className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
                {dona.map((item) => <li key={item.nombre} className="flex items-center gap-2"><i className="size-2.5 rounded-full" style={{ background: item.color }} />{item.nombre}: <strong>{soles(item.valor)}</strong></li>)}
              </ul>
            </Card>
          </div>

          <Card>
            <h2 className="mb-3 font-bold text-navy-900">Comunicados recientes</h2>
            {errorComunicados ? <ErrorMsg error={errorComunicados} /> : cargandoComunicados ? <p className="text-sm text-muted">Cargando comunicados…</p> : comunicados?.length ? <div className="divide-y divide-[#dde3ea]">
              {comunicados.slice(0, 5).map((comunicado) => (
                <article key={comunicado.id} className="py-2 first:pt-0 last:pb-0">
                  <p className="font-semibold">{comunicado.titulo}</p>
                  <p className="mt-1 text-xs text-muted">{comunicado.fecha ? new Date(comunicado.fecha).toLocaleDateString('es-PE') : '—'} · {comunicado.dirigido_a}</p>
                </article>
              ))}
            </div> : <p className="text-sm text-muted">No hay comunicados publicados.</p>}
          </Card>
        </>
      ) : !user?.docente_id && !tieneDashboard ? (
        <Card><p>Bienvenido(a), {user.nombre}. Use el menú lateral para acceder a sus opciones.</p></Card>
      ) : null}
    </div>
  )
}
