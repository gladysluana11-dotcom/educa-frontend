import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { Badge, Card, Cargando, ErrorMsg, Paginacion, Tabla, campo, useApi, useDebouncedValue } from '../components/ui.jsx'

function EstadoSolicitud({ error, mensaje }) {
  const details = Object.values(error?.errors || {}).flat()
  return (
    <>
      {mensaje && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{mensaje}</p>}
      {error && <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{details.length ? <ul className="list-inside list-disc">{details.map((detail, index) => <li key={`${index}-${detail}`}>{detail}</li>)}</ul> : error.message}</div>}
    </>
  )
}

function useSave() {
  const [error, setError] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)
  const guardar = async (fn, recargar) => {
    setError(null); setMensaje(''); setGuardando(true)
    try {
      const result = await fn()
      setMensaje(result.mensaje)
      await recargar?.()
      return result
    } catch (requestError) { setError(requestError); return null } finally { setGuardando(false) }
  }
  return { error, mensaje, guardando, guardar }
}

function Campo({ label, children, required = false, error, help }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#607080]">{label}{required && <span aria-hidden="true"> *</span>}
        <div className="mt-1 font-normal">{children}</div>
      </label>
      {help && <p className="mt-1 text-xs text-muted">{help}</p>}
      {error && <p role="alert" className="mt-1 text-xs font-medium text-[#c62828]">{error}</p>}
    </div>
  )
}

export function DatosColegio() {
  const { data, error, cargando, recargar } = useApi('/configuracion/colegio')
  const { error: saveError, mensaje, guardando, guardar } = useSave()
  const [form, setForm] = useState(null)
  useEffect(() => {
    if (!data) return
    setForm({
      nombre: data.nombre || '', ruc: data.ruc || '', codigo_modular: data.codigo_modular || '',
      direccion: data.direccion || '', distrito: data.distrito || '', telefono: data.telefono || '',
      email: data.email || '', director: data.director || '', lema: data.lema || '',
      mision: data.mision || '', vision: data.vision || '',
      hora_ingreso_docente: String(data.hora_ingreso_docente || '07:30:00').slice(0, 5),
      tolerancia_minutos: data.tolerancia_minutos ?? 10,
    })
  }, [data])
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value })
  if (cargando || !form) return <><ErrorMsg error={error} /><Cargando /></>
  const guardarCambios = async (event) => {
    event.preventDefault()
    const result = await guardar(() => api.put('/configuracion/colegio', form), recargar)
    if (result) window.dispatchEvent(new Event('sge:catalogos:actualizar'))
  }
  const fields = [
    ['nombre', 'Nombre', 150], ['ruc', 'RUC', 11], ['codigo_modular', 'Código modular', 20],
    ['direccion', 'Dirección', 200], ['distrito', 'Distrito', 80], ['telefono', 'Teléfono', 20],
    ['email', 'Correo', 150], ['director', 'Director(a)', 150], ['lema', 'Lema', 200],
  ]
  return (
    <section className="space-y-4">
      <h1 className="text-xl font-bold">Datos del colegio</h1>
      <Card><EstadoSolicitud error={saveError} mensaje={mensaje} />
        <form onSubmit={guardarCambios} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map(([key, label, max]) => <Campo key={key} label={label} required={key === 'nombre'} error={saveError?.errors?.[key]?.[0]}><input required={key === 'nombre'} type={key === 'email' ? 'email' : 'text'} maxLength={max} className={`${campo} mt-1 w-full`} value={form[key]} onChange={set(key)} /></Campo>)}
            <Campo label="Misión"><textarea maxLength="2000" className={`${campo} mt-1 min-h-28 w-full`} value={form.mision} onChange={set('mision')} /></Campo>
            <Campo label="Visión"><textarea maxLength="2000" className={`${campo} mt-1 min-h-28 w-full`} value={form.vision} onChange={set('vision')} /></Campo>
            <Campo label="Hora de ingreso docente" required error={saveError?.errors?.hora_ingreso_docente?.[0]}><input required type="time" className={`${campo} mt-1 w-full`} value={form.hora_ingreso_docente} onChange={set('hora_ingreso_docente')} /></Campo>
            <Campo label="Tolerancia (minutos)" required error={saveError?.errors?.tolerancia_minutos?.[0]}><input required type="number" min="0" max="120" className={`${campo} mt-1 w-full`} value={form.tolerancia_minutos} onChange={set('tolerancia_minutos')} /></Campo>
          </div>
          <button disabled={guardando} className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{guardando ? 'Guardando…' : 'Guardar cambios'}</button>
        </form>
      </Card>
    </section>
  )
}

const añoVacio = { anio: new Date().getFullYear() + 1, fecha_inicio: '', fecha_fin: '' }
export function AniosEscolares() {
  const { data, error, cargando, recargar } = useApi('/configuracion/anios')
  const { error: saveError, mensaje, guardando, guardar } = useSave()
  const [form, setForm] = useState(añoVacio)
  const submit = async (event) => {
    event.preventDefault()
    const result = await guardar(() => api.post('/configuracion/anios', form), recargar)
    if (result) setForm(añoVacio)
  }
  const cambiar = (year, action) => {
    if (action === 'cerrar' && !window.confirm(`¿Cerrar el año escolar ${year.anio}?`)) return
    if (action === 'activar' && !window.confirm(`¿Activar ${year.anio}? El año activo actual se cerrará.`)) return
    guardar(() => api.post(`/configuracion/anios/${year.id}/${action}`), async () => {
      await recargar()
      window.dispatchEvent(new Event('sge:catalogos:actualizar'))
    })
  }
  return (
    <section className="space-y-4">
      <h1 className="text-xl font-bold">Años escolares</h1>
      <Card><h2 className="mb-4 text-lg font-bold">Nuevo año escolar</h2><EstadoSolicitud error={saveError} mensaje={mensaje} />
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-4">
          <Campo label="Año" required error={saveError?.errors?.anio?.[0]}><input required type="number" min="2020" max="2100" className={`${campo} mt-1 w-full`} value={form.anio} onChange={(e) => setForm({ ...form, anio: e.target.value })} /></Campo>
          <Campo label="Fecha de inicio" required error={saveError?.errors?.fecha_inicio?.[0]}><input required type="date" className={`${campo} mt-1 w-full`} value={form.fecha_inicio} onChange={(e) => setForm({ ...form, fecha_inicio: e.target.value })} /></Campo>
          <Campo label="Fecha de fin" required error={saveError?.errors?.fecha_fin?.[0]}><input required type="date" className={`${campo} mt-1 w-full`} value={form.fecha_fin} onChange={(e) => setForm({ ...form, fecha_fin: e.target.value })} /></Campo>
          <button disabled={guardando} className="self-end rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Registrar</button>
        </form>
        <p className="mt-3 text-xs text-muted">RN-21: solo puede existir un año escolar activo. Al activar un año, el anterior se cierra.</p>
      </Card>
      <Card><ErrorMsg error={error} />{cargando ? <Cargando /> : <Tabla filas={data || []} columnas={[
        { titulo: 'Año', render: (year) => <strong>{year.anio}</strong> },
        { titulo: 'Inicio', render: (year) => year.fecha_inicio },
        { titulo: 'Fin', render: (year) => year.fecha_fin },
        { titulo: 'Estado', render: (year) => <Badge estado={year.estado} /> },
        { titulo: '', render: (year) => <div className="flex gap-2">
          {year.estado !== 'activo' && <button onClick={() => cambiar(year, 'activar')} disabled={guardando} className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-bold text-white">Activar</button>}
          {year.estado !== 'cerrado' && <button onClick={() => cambiar(year, 'cerrar')} disabled={guardando} className="rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 ring-slate-300">Cerrar</button>}
        </div> },
      ]} vacio="No hay años escolares registrados." />}</Card>
    </section>
  )
}

const gradoVacio = { nivel_id: '', nombre: '', orden: 1 }
const seccionVacia = { grado_id: '', nombre: '', vacantes: 30, turno: 'manana' }
export function EstructuraAcademica() {
  const { data: catalogos } = useApi('/catalogos')
  const [anio, setAnio] = useState('')
  const { data, error, cargando, recargar } = useApi('/configuracion/estructura', { anio_escolar_id: anio })
  const { error: saveError, mensaje, guardando, guardar } = useSave()
  const [grado, setGrado] = useState(gradoVacio)
  const [seccion, setSeccion] = useState(seccionVacia)
  const [cambiosSeccion, setCambiosSeccion] = useState({})
  const niveles = data?.niveles || []
  const grados = niveles.flatMap((nivel) => nivel.grados.map((g) => ({ ...g, nivel_id: nivel.id, nivel: nivel.nombre })))
  useEffect(() => {
    if (data?.anio_escolar_id && !anio) setAnio(String(data.anio_escolar_id))
    if (!grado.nivel_id && niveles.length) setGrado((current) => ({ ...current, nivel_id: String(niveles[0].id) }))
    if (!seccion.grado_id && grados.length) setSeccion((current) => ({ ...current, grado_id: String(grados[0].id) }))
  }, [data])
  const create = (event, endpoint, payload, reset) => {
    event.preventDefault()
    guardar(() => api.post(endpoint, payload), async () => { await recargar(); reset() })
  }
  const actualizar = async (section) => {
    const values = cambiosSeccion[section.id] || {}
    const result = await guardar(() => api.put(`/configuracion/secciones/${section.id}`, {
      vacantes: values.vacantes ?? section.vacantes,
      turno: values.turno ?? section.turno,
    }), async () => {
      await recargar()
      window.dispatchEvent(new Event('sge:catalogos:actualizar'))
    })
    if (result) setCambiosSeccion((current) => { const next = { ...current }; delete next[section.id]; return next })
  }
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-xl font-bold">Grados y secciones</h1>
        <select className={campo} aria-label="Año escolar" value={anio || data?.anio_escolar_id || ''} onChange={(e) => setAnio(e.target.value)}>{(catalogos?.anios || data?.anios || []).map((year) => <option key={year.id} value={year.id}>{year.anio} · {year.estado}</option>)}</select>
      </div>
      <EstadoSolicitud error={saveError} mensaje={mensaje} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><h2 className="mb-4 text-lg font-bold">Nuevo grado</h2>
          <form onSubmit={(e) => create(e, '/configuracion/grados', grado, () => setGrado(gradoVacio))} className="grid gap-3 sm:grid-cols-2">
            <Campo label="Nivel" required error={saveError?.errors?.nivel_id?.[0]}><select required className={`${campo} mt-1 w-full`} value={grado.nivel_id} onChange={(e) => setGrado({ ...grado, nivel_id: e.target.value })}>{niveles.map((n) => <option key={n.id} value={n.id}>{n.nombre}</option>)}</select></Campo>
            <Campo label="Nombre" required error={saveError?.errors?.nombre?.[0]}><input required maxLength="40" placeholder="Ej. 1.er grado" className={`${campo} mt-1 w-full`} value={grado.nombre} onChange={(e) => setGrado({ ...grado, nombre: e.target.value })} /></Campo>
            <Campo label="Orden" required error={saveError?.errors?.orden?.[0]}><input required type="number" min="1" max="20" className={`${campo} mt-1 w-full`} value={grado.orden} onChange={(e) => setGrado({ ...grado, orden: e.target.value })} /></Campo>
            <button disabled={guardando || !niveles.length} className="self-end rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Agregar grado</button>
          </form>
        </Card>
        <Card><h2 className="mb-4 text-lg font-bold">Nueva sección</h2>
          <form onSubmit={(e) => create(e, '/configuracion/secciones', { ...seccion, anio_escolar_id: anio || data?.anio_escolar_id }, () => setSeccion(seccionVacia))} className="grid gap-3 sm:grid-cols-2">
            <Campo label="Grado" required error={saveError?.errors?.grado_id?.[0]}><select required className={`${campo} mt-1 w-full`} value={seccion.grado_id} onChange={(e) => setSeccion({ ...seccion, grado_id: e.target.value })}>{grados.map((g) => <option key={g.id} value={g.id}>{g.nivel} · {g.nombre}</option>)}</select></Campo>
            <Campo label="Sección" required error={saveError?.errors?.nombre?.[0]}><input required maxLength="5" placeholder="B" className={`${campo} mt-1 w-full`} value={seccion.nombre} onChange={(e) => setSeccion({ ...seccion, nombre: e.target.value })} /></Campo>
            <Campo label="Vacantes" required error={saveError?.errors?.vacantes?.[0]}><input required type="number" min="1" max="60" className={`${campo} mt-1 w-full`} value={seccion.vacantes} onChange={(e) => setSeccion({ ...seccion, vacantes: e.target.value })} /></Campo>
            <Campo label="Turno" required error={saveError?.errors?.turno?.[0]}><select required className={`${campo} mt-1 w-full`} value={seccion.turno} onChange={(e) => setSeccion({ ...seccion, turno: e.target.value })}><option value="manana">Mañana</option><option value="tarde">Tarde</option></select></Campo>
            <button disabled={guardando || !grados.length || !(anio || data?.anio_escolar_id)} className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Agregar sección</button>
          </form>
        </Card>
      </div>
      <ErrorMsg error={error} />
      {cargando ? <Cargando /> : niveles.map((nivel) => <Card key={nivel.id}>
        <h2 className="mb-3 text-lg font-bold">{nivel.nombre}</h2>
        <Tabla filas={nivel.grados.flatMap((g) => g.secciones.map((s) => ({ ...s, grado: g.nombre })))} vacio="No hay secciones para este nivel y año." columnas={[
          { titulo: 'Grado', render: (s) => s.grado }, { titulo: 'Sección', render: (s) => s.nombre },
          { titulo: 'Matrículas vigentes', derecha: true, render: (s) => s.ocupadas },
          { titulo: 'Vacantes', render: (s) => <input aria-label={`Vacantes ${s.grado} ${s.nombre}`} type="number" min={Math.max(1, s.ocupadas)} max="60" value={cambiosSeccion[s.id]?.vacantes ?? s.vacantes} className={`${campo} w-24`} onChange={(e) => setCambiosSeccion({ ...cambiosSeccion, [s.id]: { ...cambiosSeccion[s.id], vacantes: e.target.value } })} /> },
          { titulo: 'Turno', render: (s) => <select aria-label={`Turno ${s.grado} ${s.nombre}`} className={campo} value={cambiosSeccion[s.id]?.turno ?? s.turno} onChange={(e) => setCambiosSeccion({ ...cambiosSeccion, [s.id]: { ...cambiosSeccion[s.id], turno: e.target.value } })}><option value="manana">Mañana</option><option value="tarde">Tarde</option></select> },
          { titulo: '', render: (s) => <button onClick={() => actualizar(s)} disabled={guardando} className="rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 ring-slate-300">Actualizar</button> },
        ]} />
      </Card>)}
    </section>
  )
}

export function Cursos() {
  const { data, error, cargando, recargar } = useApi('/configuracion/cursos')
  const { error: saveError, mensaje, guardando, guardar } = useSave()
  const [form, setForm] = useState({ nivel_id: '', nombre: '', horas_semanales: 4 })
  useEffect(() => { if (!form.nivel_id && data?.length) setForm((current) => ({ ...current, nivel_id: String(data[0].id) })) }, [data])
  const submit = async (event) => {
    event.preventDefault()
    const result = await guardar(() => api.post('/configuracion/cursos', form), recargar)
    if (result) setForm((current) => ({ ...current, nombre: '' }))
  }
  const eliminar = (course) => {
    if (window.confirm(`¿Eliminar el curso ${course.nombre}?`)) guardar(() => api.del(`/configuracion/cursos/${course.id}`), recargar)
  }
  return (
    <section className="space-y-4"><h1 className="text-xl font-bold">Cursos</h1>
      <Card><h2 className="mb-4 text-lg font-bold">Nuevo curso</h2><EstadoSolicitud error={saveError} mensaje={mensaje} />
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-4">
          <Campo label="Nivel" required error={saveError?.errors?.nivel_id?.[0]}><select required className={`${campo} mt-1 w-full`} value={form.nivel_id} onChange={(e) => setForm({ ...form, nivel_id: e.target.value })}>{data?.map((n) => <option key={n.id} value={n.id}>{n.nombre}</option>)}</select></Campo>
          <Campo label="Nombre del curso" required error={saveError?.errors?.nombre?.[0]}><input required maxLength="80" className={`${campo} mt-1 w-full`} value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></Campo>
          <Campo label="Horas semanales" required error={saveError?.errors?.horas_semanales?.[0]}><input required type="number" min="1" max="20" className={`${campo} mt-1 w-full`} value={form.horas_semanales} onChange={(e) => setForm({ ...form, horas_semanales: e.target.value })} /></Campo>
          <button disabled={guardando} className="self-end rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Agregar</button>
        </form>
      </Card><ErrorMsg error={error} />{cargando ? <Cargando /> : <div className="grid gap-4 lg:grid-cols-3">{(data || []).map((level) => <Card key={level.id}><h2 className="mb-3 text-lg font-bold">{level.nombre}</h2><div className="divide-y divide-slate-100">{level.cursos.map((course) => <div key={course.id} className="flex items-center justify-between gap-3 py-2 text-sm"><span>{course.nombre} <span className="text-muted">({course.horas_semanales} h)</span></span><button onClick={() => eliminar(course)} disabled={guardando} className="text-xs font-semibold text-red-700">Eliminar</button></div>)}</div></Card>)}</div>}</section>
  )
}

const docenteVacio = { dni: '', nombres: '', apellidos: '', especialidad: '', telefono: '', email: '', estado: 'activo', crear_acceso: true }
export function Docentes() {
  const [q, setQ] = useState('')
  const qDebounced = useDebouncedValue(q)
  const [page, setPage] = useState(1)
  const { data, meta, error, cargando, recargar } = useApi('/configuracion/docentes', { q: qDebounced, page })
  const { error: saveError, mensaje, guardando, guardar } = useSave()
  const [form, setForm] = useState(docenteVacio)
  const [editId, setEditId] = useState(null)
  const submit = async (event) => {
    event.preventDefault()
    const result = await guardar(
      () => editId ? api.put(`/configuracion/docentes/${editId}`, form) : api.post('/configuracion/docentes', form),
      recargar,
    )
    if (result) { setForm(docenteVacio); setEditId(null) }
  }
  const editar = (teacher) => {
    setEditId(teacher.id)
    setForm({ ...docenteVacio, dni: teacher.dni, nombres: teacher.nombres, apellidos: teacher.apellidos, especialidad: teacher.especialidad || '', telefono: teacher.telefono || '', email: teacher.email || '', estado: teacher.estado })
  }
  return (
    <section className="space-y-4"><h1 className="text-xl font-bold">Docentes</h1>
      <Card><h2 className="mb-4 text-lg font-bold">{editId ? 'Editar docente' : 'Nuevo docente'}</h2><EstadoSolicitud error={saveError} mensaje={mensaje} />
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Campo label="DNI" required error={saveError?.errors?.dni?.[0]}><input required inputMode="numeric" maxLength="8" pattern="[0-9]{8}" className={`${campo} mt-1 w-full`} value={form.dni} onChange={(e) => setForm({ ...form, dni: e.target.value })} /></Campo>
          <Campo label="Nombres" required error={saveError?.errors?.nombres?.[0]}><input required maxLength="80" className={`${campo} mt-1 w-full`} value={form.nombres} onChange={(e) => setForm({ ...form, nombres: e.target.value })} /></Campo>
          <Campo label="Apellidos" required error={saveError?.errors?.apellidos?.[0]}><input required maxLength="80" className={`${campo} mt-1 w-full`} value={form.apellidos} onChange={(e) => setForm({ ...form, apellidos: e.target.value })} /></Campo>
          <Campo label="Especialidad" error={saveError?.errors?.especialidad?.[0]}><input maxLength="100" className={`${campo} mt-1 w-full`} value={form.especialidad} onChange={(e) => setForm({ ...form, especialidad: e.target.value })} /></Campo>
          <Campo label="Teléfono" error={saveError?.errors?.telefono?.[0]}><input maxLength="15" className={`${campo} mt-1 w-full`} value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></Campo>
          <Campo label="Correo" error={saveError?.errors?.email?.[0]}><input type="email" maxLength="150" className={`${campo} mt-1 w-full`} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Campo>
          <Campo label="Estado" error={saveError?.errors?.estado?.[0]}><select className={`${campo} mt-1 w-full`} value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></Campo>
          {!editId && <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" checked={form.crear_acceso} onChange={(e) => setForm({ ...form, crear_acceso: e.target.checked })} /> Crear cuenta de acceso (web y app móvil) con el correo indicado. Contraseña inicial: DNI.</label>}
          <div className="flex items-end gap-2"><button disabled={guardando} className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{editId ? 'Guardar cambios' : 'Registrar docente'}</button>{editId && <button type="button" onClick={() => { setEditId(null); setForm(docenteVacio) }} className="rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-slate-300">Cancelar</button>}</div>
        </form>
      </Card>
      <Card><div className="mb-4 flex flex-wrap items-center gap-3"><label><span className="sr-only">Buscar docente</span><input className={`${campo} w-64`} placeholder="Buscar por nombre o DNI" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} /></label>{(q !== qDebounced || (cargando && qDebounced)) && <span role="status" className="text-xs text-muted">Buscando…</span>}</div><ErrorMsg error={error} />
        {cargando ? <Cargando /> : <Tabla filas={data || []} columnas={[
          { titulo: 'DNI', render: (teacher) => teacher.dni },
          { titulo: 'Docente', render: (teacher) => <strong>{teacher.nombre}</strong> },
          { titulo: 'Especialidad', render: (teacher) => teacher.especialidad || '—' },
          { titulo: 'Asignaciones', derecha: true, render: (teacher) => teacher.asignaciones },
          { titulo: 'Estado', render: (teacher) => <Badge estado={teacher.estado} /> },
          { titulo: '', render: (teacher) => <button onClick={() => editar(teacher)} className="text-xs font-semibold text-brand">Editar</button> },
        ]} />}
        <Paginacion meta={meta} onPagina={setPage} />
      </Card>
    </section>
  )
}

export function Asignaciones() {
  const { data, error, cargando, recargar } = useApi('/configuracion/asignaciones')
  const { error: saveError, mensaje, guardando, guardar } = useSave()
  const [form, setForm] = useState({ docente_id: '', curso_id: '', seccion_id: '' })
  useEffect(() => {
    if (!data) return
    setForm((current) => ({
      docente_id: current.docente_id || String(data.docentes?.[0]?.id || ''),
      curso_id: current.curso_id || String(data.cursos?.[0]?.id || ''),
      seccion_id: current.seccion_id || String(data.secciones?.[0]?.id || ''),
    }))
  }, [data])
  const submit = async (event) => {
    event.preventDefault()
    const result = await guardar(() => api.post('/configuracion/asignaciones', form), recargar)
    if (result) window.dispatchEvent(new Event('sge:catalogos:actualizar'))
  }
  const quitar = (assignment) => {
    if (window.confirm(`¿Eliminar la asignación de ${assignment.curso}?`)) guardar(() => api.del(`/configuracion/asignaciones/${assignment.id}`), recargar)
  }
  const courses = data?.cursos || []
  const filteredCourses = courses.filter((course) => {
    const section = data?.secciones?.find((item) => String(item.id) === String(form.seccion_id))
    return !section || !course.nivel_id || section.nivel_id === course.nivel_id
  })
  return (
    <section className="space-y-4"><h1 className="text-xl font-bold">Asignaciones docentes {data?.anio_activo && `· ${data.anio_activo.anio}`}</h1>
      {!data?.anio_activo && !cargando && <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">No hay un año escolar activo. Active uno en “Años escolares”.</p>}
      <Card><h2 className="mb-4 text-lg font-bold">Nueva asignación</h2><EstadoSolicitud error={saveError} mensaje={mensaje} />
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Campo label="Docente" required error={saveError?.errors?.docente_id?.[0]}><select required className={`${campo} mt-1 w-full`} value={form.docente_id} onChange={(e) => setForm({ ...form, docente_id: e.target.value })}>{data?.docentes?.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.nombre}</option>)}</select></Campo>
          <Campo label="Sección" required error={saveError?.errors?.seccion_id?.[0]}><select required className={`${campo} mt-1 w-full`} value={form.seccion_id} onChange={(e) => setForm({ ...form, seccion_id: e.target.value, curso_id: '' })}>{data?.secciones?.map((section) => <option key={section.id} value={section.id}>{section.nombre}</option>)}</select></Campo>
          <Campo label="Curso" required error={saveError?.errors?.curso_id?.[0]}><select required className={`${campo} mt-1 w-full`} value={form.curso_id} onChange={(e) => setForm({ ...form, curso_id: e.target.value })}>{filteredCourses.map((course) => <option key={course.id} value={course.id}>{course.nombre}</option>)}</select></Campo>
          <button disabled={guardando || !data?.anio_activo} className="self-end rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Asignar</button>
        </form>
      </Card><ErrorMsg error={error} />
      <Card>{cargando ? <Cargando /> : <Tabla filas={data?.asignaciones || []} columnas={[
        { titulo: 'Sección', render: (item) => item.seccion },
        { titulo: 'Curso', render: (item) => item.curso },
        { titulo: 'Docente', render: (item) => item.docente },
        { titulo: '', render: (item) => <button disabled={guardando} onClick={() => quitar(item)} className="text-xs font-semibold text-red-700">Quitar</button> },
      ]} vacio="Sin asignaciones." />}</Card>
    </section>
  )
}
