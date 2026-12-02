import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Badge, Card, Cargando, ErrorMsg, Tabla, campo, useApi } from '../components/ui.jsx'
import { BtnPrimario, Campo } from '../components/forms.jsx'

const hoyLocal = () => {
  const fecha = new Date()
  fecha.setMinutes(fecha.getMinutes() - fecha.getTimezoneOffset())
  return fecha.toISOString().slice(0, 10)
}

export function AsistenciaAlumnos() {
  const [seccionId, setSeccionId] = useState('')
  const [fecha, setFecha] = useState(hoyLocal())
  const [registros, setRegistros] = useState({})
  const [mensaje, setMensaje] = useState('')
  const [errorGuardar, setErrorGuardar] = useState(null)
  const { data, error, cargando, recargar } = useApi('/asistencia/alumnos', { seccion_id: seccionId, fecha })

  useEffect(() => {
    if (!data) return
    setRegistros(Object.fromEntries(data.alumnos.map((alumno) => [
      alumno.matricula_id, { estado: alumno.estado || '', observacion: alumno.observacion || '' },
    ])))
  }, [data])

  const guardar = async (e) => {
    e.preventDefault()
    setErrorGuardar(null)
    setMensaje('')
    try {
      const resultado = await api.post('/asistencia/alumnos', { seccion_id: Number(seccionId), fecha, asistencia: registros })
      setMensaje(resultado.mensaje)
      recargar()
    } catch (err) {
      setErrorGuardar(err)
    }
  }

  const marcarTodos = () => setRegistros((actual) => Object.fromEntries(
    Object.entries(actual).map(([id, registro]) => [id, { ...registro, estado: 'presente' }]),
  ))

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Asistencia de alumnos</h1>
      <Card>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-semibold">Sección
            <select required className={`${campo} mt-1 block`} value={seccionId} onChange={(e) => setSeccionId(e.target.value)}>
              <option value="">Seleccione una sección</option>{data?.secciones?.map((seccion) => <option key={seccion.id} value={seccion.id}>{seccion.nombre}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">Fecha
            <input type="date" max={hoyLocal()} className={`${campo} mt-1 block`} value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </label>
          {data?.puede_registrar && data.alumnos.length > 0 && <button type="button" className={`${campo} font-semibold`} onClick={marcarTodos}>Marcar todos presentes</button>}
        </div>
        {data?.secciones?.length === 0 && <p className="mt-3 text-sm text-muted">No tiene secciones disponibles.</p>}
      </Card>
      <ErrorMsg error={error || errorGuardar} />
      {mensaje && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">{mensaje}</p>}
      {cargando && !data ? <Cargando /> : data?.seccion_id && (
        <Card>
          <form onSubmit={guardar}>
            <h2 className="mb-4 font-bold">{data.seccion} · {new Date(`${data.fecha}T00:00:00`).toLocaleDateString('es-PE')}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead><tr className="border-b border-slate-200 text-muted"><th className="px-2 py-2">Alumno</th>{data.estados.map((estado) => <th key={estado} className="px-2 py-2 text-center capitalize">{estado}</th>)}<th className="px-2 py-2">Observación</th></tr></thead>
                <tbody>{data.alumnos.map((alumno) => (
                  <tr key={alumno.matricula_id} className="border-b border-slate-100 last:border-0">
                    <td className="px-2 py-2"><span className="font-semibold">{alumno.alumno}</span><span className="block text-xs text-muted">{alumno.codigo}</span></td>
                    {data.estados.map((estado) => <td key={estado} className="px-2 py-2 text-center"><input type="radio" name={`estado-${alumno.matricula_id}`} aria-label={`${alumno.alumno}: ${estado}`} disabled={!data.puede_registrar} checked={registros[alumno.matricula_id]?.estado === estado} onChange={() => setRegistros((actual) => ({ ...actual, [alumno.matricula_id]: { ...actual[alumno.matricula_id], estado } }))} /></td>)}
                    <td className="px-2 py-2"><input maxLength={200} aria-label={`Observación para ${alumno.alumno}`} disabled={!data.puede_registrar} className={`${campo} min-w-40`} value={registros[alumno.matricula_id]?.observacion || ''} onChange={(e) => setRegistros((actual) => ({ ...actual, [alumno.matricula_id]: { ...actual[alumno.matricula_id], observacion: e.target.value } }))} /></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            {data.puede_registrar && data.alumnos.length > 0 && <BtnPrimario className="mt-4"><Check size={16} className="mr-1 inline" />Guardar asistencia</BtnPrimario>}
          </form>
        </Card>
      )}
    </div>
  )
}

export function AsistenciaDocentes() {
  const [fecha, setFecha] = useState(hoyLocal())
  const [ediciones, setEdiciones] = useState({})
  const [guardando, setGuardando] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [errorGuardar, setErrorGuardar] = useState(null)
  const { data, error, cargando, recargar } = useApi('/asistencia/docentes', { fecha })

  useEffect(() => {
    if (!data) return
    setEdiciones(Object.fromEntries(data.docentes.map((docente) => [
      docente.id, { estado: docente.registro?.estado || '', observacion: docente.registro?.observacion || '' },
    ])))
  }, [data])

  const actualizar = (id, campoNombre, valor) => setEdiciones((actual) => ({
    ...actual, [id]: { ...actual[id], [campoNombre]: valor },
  }))
  const guardar = async (docente) => {
    setGuardando(docente.id)
    setMensaje('')
    setErrorGuardar(null)
    try {
      const resultado = await api.post('/asistencia/docentes', {
        docente_id: docente.id, fecha, ...ediciones[docente.id],
      })
      setMensaje(`Asistencia de ${docente.nombre} actualizada.`)
      recargar()
      return resultado
    } catch (err) {
      setErrorGuardar(err)
    } finally {
      setGuardando(null)
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Asistencia docente</h1>
      <Card>
        <label className="text-sm font-semibold">Fecha<input type="date" max={hoyLocal()} className={`${campo} mt-1 block`} value={fecha} onChange={(e) => setFecha(e.target.value)} /></label>
        <p className="mt-3 text-sm text-muted">La entrada se marca desde la sección «Mi asistencia». El registro manual permite actualizar faltas y justificaciones.</p>
      </Card>
      <ErrorMsg error={error || errorGuardar} />
      {mensaje && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">{mensaje}</p>}
      <Card>
        {cargando && !data ? <Cargando /> : <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-slate-200 text-muted"><th className="px-2 py-2">Docente</th><th className="px-2 py-2">Entrada</th><th className="px-2 py-2">Salida</th><th className="px-2 py-2">Estado</th><th className="px-2 py-2">Origen</th><th className="px-2 py-2">Actualizar estado / observación</th></tr></thead>
            <tbody>{(data?.docentes || []).map((docente) => (
              <tr key={docente.id} className="border-b border-slate-100 last:border-0">
                <td className="px-2 py-2 font-semibold">{docente.nombre}</td>
                <td className="px-2 py-2">{docente.registro?.entrada || '—'}</td>
                <td className="px-2 py-2">{docente.registro?.salida || '—'}</td>
                <td className="px-2 py-2">{docente.registro ? <Badge estado={docente.registro.estado} /> : 'Sin registro'}</td>
                <td className="px-2 py-2">{docente.registro?.origen || '—'}</td>
                <td className="px-2 py-2">
                  <div className="flex min-w-[22rem] gap-2">
                    <label className="sr-only" htmlFor={`estado-docente-${docente.id}`}>Estado de {docente.nombre}</label>
                    <select id={`estado-docente-${docente.id}`} className={campo} value={ediciones[docente.id]?.estado || ''} onChange={(e) => actualizar(docente.id, 'estado', e.target.value)}>
                      <option value="">Seleccionar estado</option>{data.estados.map((estado) => <option key={estado} value={estado}>{estado}</option>)}
                    </select>
                    <label className="sr-only" htmlFor={`observacion-docente-${docente.id}`}>Observación de {docente.nombre}</label>
                    <input id={`observacion-docente-${docente.id}`} maxLength={200} placeholder="Observación" className={campo} value={ediciones[docente.id]?.observacion || ''} onChange={(e) => actualizar(docente.id, 'observacion', e.target.value)} />
                    <button disabled={!ediciones[docente.id]?.estado || guardando === docente.id} onClick={() => guardar(docente)} className="rounded-lg px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 disabled:opacity-40">Guardar</button>
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>}
      </Card>
    </div>
  )
}

export function MiAsistencia() {
  const [version, setVersion] = useState(0)
  const [mensaje, setMensaje] = useState('')
  const [errorGuardar, setErrorGuardar] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const { data, error, cargando } = useApi('/asistencia/mi-asistencia', { version })
  const hoy = data?.hoy

  const marcar = async (tipo) => {
    setGuardando(true)
    setErrorGuardar(null)
    setMensaje('')
    try {
      const resultado = await api.post('/asistencia/marcar', { tipo })
      setMensaje(resultado.mensaje)
      setVersion((actual) => actual + 1)
    } catch (err) {
      setErrorGuardar(err)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Mi asistencia</h1>
      <ErrorMsg error={error || errorGuardar} />
      {mensaje && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">{mensaje}</p>}
      <Card>
        {cargando && !data ? <Cargando /> : <>
          <h2 className="mb-2 font-bold">Registro de hoy</h2>
          {hoy ? <p className="mb-4 text-sm text-muted">Entrada: {hoy.entrada || '—'} · Salida: {hoy.salida || '—'} · <Badge estado={hoy.estado} /></p> : <p className="mb-4 text-sm text-muted">Aún no registraste tu entrada de hoy.</p>}
          {!hoy?.entrada && <BtnPrimario disabled={guardando} onClick={() => marcar('entrada')}>Registrar entrada</BtnPrimario>}
          {hoy?.entrada && !hoy?.salida && <BtnPrimario disabled={guardando} onClick={() => marcar('salida')}>Registrar salida</BtnPrimario>}
          {hoy?.salida && <p className="text-sm font-semibold text-green-700">Jornada marcada.</p>}
        </>}
      </Card>
      <Card>
        <h2 className="mb-3 font-bold">Historial reciente</h2>
        {data?.historial?.length ? <Tabla filas={data.historial} columnas={[
          { titulo: 'Fecha', render: (fila) => new Date(`${fila.fecha}T00:00:00`).toLocaleDateString('es-PE') },
          { titulo: 'Entrada', render: (fila) => fila.entrada || '—' },
          { titulo: 'Salida', render: (fila) => fila.salida || '—' },
          { titulo: 'Estado', render: (fila) => <Badge estado={fila.estado} /> },
        ]} /> : <p className="text-sm text-muted">No hay marcaciones anteriores.</p>}
      </Card>
    </div>
  )
}

export function Avances() {
  const { data, error, cargando } = useApi('/avances')
  const columnas = [
    { titulo: 'Sección', render: (a) => a.seccion },
    { titulo: 'Curso', render: (a) => a.curso },
    { titulo: 'Docente', render: (a) => a.docente },
    { titulo: 'Unidades', render: (a) => a.unidades },
    { titulo: 'Avance promedio', render: (a) => <div><div className="h-2 w-32 overflow-hidden rounded-full bg-slate-100"><div className={`h-full ${a.retrasadas ? 'bg-red-500' : 'bg-brand'}`} style={{ width: `${a.avance_promedio}%` }} /></div><span className="text-xs text-muted">{a.avance_promedio} %</span></div> },
    { titulo: 'Retrasadas', render: (a) => a.retrasadas ? <Badge estado="vencida" /> : '0' },
    { titulo: '', render: (a) => <Link className="font-semibold text-brand hover:underline" to={`/sistema/avances/${a.id}`}>Abrir</Link> },
  ]
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Avance de unidades didácticas {data?.anio && `· ${data.anio}`}</h1>
      <Card><ErrorMsg error={error} />{cargando && !data ? <Cargando /> : <Tabla columnas={columnas} filas={data?.asignaciones || []} vacio="No hay asignaciones en el año activo." />}</Card>
    </div>
  )
}

export function AvanceDetalle() {
  const { id } = useParams()
  const { puede } = useAuth()
  const [version, setVersion] = useState(0)
  const [unidad, setUnidad] = useState({ numero: '', titulo: '', fecha_inicio: '', fecha_fin: '' })
  const [avances, setAvances] = useState({})
  const [errorGuardar, setErrorGuardar] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState('')
  const { data, error, cargando } = useApi(`/avances/${id}`, { version })

  const enviar = async (accion, path, body) => {
    setGuardando(accion)
    setErrorGuardar(null)
    setMensaje('')
    try {
      const resultado = await api.post(path, body)
      setMensaje(resultado.mensaje)
      setVersion((actual) => actual + 1)
      return true
    } catch (err) {
      setErrorGuardar(err)
      return false
    } finally {
      setGuardando('')
    }
  }
  const agregarUnidad = async (e) => {
    e.preventDefault()
    const guardado = await enviar('unidad', `/avances/${id}/unidades`, unidad)
    if (guardado) setUnidad({ numero: '', titulo: '', fecha_inicio: '', fecha_fin: '' })
  }
  const registrar = (e, item) => {
    e.preventDefault()
    enviar(String(item.id), `/unidades/${item.id}/avances`, avances[item.id])
  }

  if (cargando && !data) return <Cargando />
  if (error) return <ErrorMsg error={error} />

  return (
    <div className="space-y-4">
      <Link to="/sistema/avances" className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"><ArrowLeft size={16} /> Volver a avances</Link>
      <h1 className="text-xl font-bold">{data.curso} · {data.seccion}</h1>
      <p className="text-sm text-muted">Docente: {data.docente}</p>
      <ErrorMsg error={errorGuardar} />
      {mensaje && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">{mensaje}</p>}
      {puede('avance.registrar') && <Card>
        <details>
          <summary className="cursor-pointer font-semibold">Registrar nueva unidad</summary>
          <form onSubmit={agregarUnidad} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Campo etiqueta="N.º"><input type="number" min="1" max="20" required className={`${campo} mt-1 w-full`} value={unidad.numero} onChange={(e) => setUnidad({ ...unidad, numero: e.target.value })} /></Campo>
            <Campo etiqueta="Título"><input required maxLength={150} className={`${campo} mt-1 w-full`} value={unidad.titulo} onChange={(e) => setUnidad({ ...unidad, titulo: e.target.value })} /></Campo>
            <Campo etiqueta="Inicio"><input type="date" required className={`${campo} mt-1 w-full`} value={unidad.fecha_inicio} onChange={(e) => setUnidad({ ...unidad, fecha_inicio: e.target.value })} /></Campo>
            <Campo etiqueta="Fin"><input type="date" required className={`${campo} mt-1 w-full`} value={unidad.fecha_fin} onChange={(e) => setUnidad({ ...unidad, fecha_fin: e.target.value })} /></Campo>
            <BtnPrimario disabled={guardando === 'unidad'} className="self-end">Agregar unidad</BtnPrimario>
          </form>
        </details>
      </Card>}
      {(data.unidades || []).map((item) => (
        <Card key={item.id}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div><h2 className="font-bold">Unidad {item.numero}: {item.titulo}</h2><p className="text-sm text-muted">{item.fecha_inicio} al {item.fecha_fin}</p></div>
            <div className="flex gap-2"><Badge estado={item.estado} />{item.retrasada && <Badge estado="vencida" />}</div>
          </div>
          <div className="mt-3 h-2 max-w-md overflow-hidden rounded-full bg-slate-100"><div className={`h-full ${item.retrasada ? 'bg-red-500' : 'bg-brand'}`} style={{ width: `${item.porcentaje}%` }} /></div>
          <p className="mt-1 text-sm font-semibold">{item.porcentaje} % de avance</p>
          {item.avances.length > 0 && <div className="mt-3"><Tabla filas={item.avances} columnas={[
            { titulo: 'Fecha', render: (a) => a.fecha },
            { titulo: '%', render: (a) => a.porcentaje },
            { titulo: 'Actividades', render: (a) => a.actividades },
            { titulo: 'Observaciones', render: (a) => a.observaciones || '—' },
            { titulo: 'Registró', render: (a) => a.usuario || '—' },
          ]} /></div>}
          {puede('avance.registrar') && item.porcentaje < 100 && <form onSubmit={(e) => registrar(e, item)} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Campo etiqueta={`Nuevo % (≥ ${item.porcentaje})`}><input type="number" step="0.5" min={item.porcentaje} max="100" required className={`${campo} mt-1 w-full`} value={avances[item.id]?.porcentaje || ''} onChange={(e) => setAvances({ ...avances, [item.id]: { ...avances[item.id], porcentaje: e.target.value } })} /></Campo>
            <Campo etiqueta="Actividades realizadas"><input minLength={5} maxLength={2000} required className={`${campo} mt-1 w-full`} value={avances[item.id]?.actividades || ''} onChange={(e) => setAvances({ ...avances, [item.id]: { ...avances[item.id], actividades: e.target.value } })} /></Campo>
            <Campo etiqueta="Observaciones"><input maxLength={255} className={`${campo} mt-1 w-full`} value={avances[item.id]?.observaciones || ''} onChange={(e) => setAvances({ ...avances, [item.id]: { ...avances[item.id], observaciones: e.target.value } })} /></Campo>
            <Campo etiqueta="Fecha"><input type="date" max={hoyLocal()} className={`${campo} mt-1 w-full`} value={avances[item.id]?.fecha || hoyLocal()} onChange={(e) => setAvances({ ...avances, [item.id]: { ...avances[item.id], fecha: e.target.value } })} /></Campo>
            <BtnPrimario disabled={guardando === String(item.id)} className="self-end">Registrar avance</BtnPrimario>
          </form>}
        </Card>
      ))}
      {!data.unidades.length && <Card><p className="text-sm text-muted">Aún no hay unidades didácticas para esta asignación.</p></Card>}
    </div>
  )
}
