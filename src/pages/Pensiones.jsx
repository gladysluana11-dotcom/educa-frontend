import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, soles } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Badge, Card, Cargando, ErrorMsg, Tabla, campo, useApi, useDebouncedValue } from '../components/ui.jsx'

function Deudas() {
  const [q, setQ] = useState('')
  const qDebounced = useDebouncedValue(q)
  const { data, error, cargando } = useApi('/deudas')
  if (cargando) return <Cargando />
  if (error) return <ErrorMsg error={error} />
  const consulta = qDebounced.trim().toLocaleLowerCase('es-PE')
  const deudores = (data?.deudores || []).filter((deudor) => [
    deudor.alumno.nombre, deudor.alumno.codigo, deudor.seccion, deudor.apoderado, deudor.telefono,
  ].some((valor) => String(valor || '').toLocaleLowerCase('es-PE').includes(consulta)))
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <label><span className="sr-only">Buscar deuda por estudiante, código, sección o apoderado</span><input className={`${campo} w-64`} placeholder="Buscar alumno, código o apoderado" value={q} onChange={(event) => setQ(event.target.value)} /></label>
        {(q !== qDebounced || (cargando && qDebounced)) && <span role="status" className="text-xs text-muted">Buscando…</span>}
      </div>
      <Tabla vacio="No hay alumnos con deuda vencida." filas={deudores} columnas={[
        { titulo: 'Estudiante', render: (d) => <span className="font-semibold">{d.alumno.nombre}</span> },
        { titulo: 'Sección', render: (d) => d.seccion },
        { titulo: 'Apoderado', render: (d) => d.apoderado ? `${d.apoderado} · ${d.telefono ?? ''}` : '—' },
        { titulo: 'Cuotas', derecha: true, render: (d) => d.cuotas },
        { titulo: 'Deuda', derecha: true, render: (d) => <span className="font-bold text-bad">{soles(d.total)}</span> },
      ]} />
    </>
  )
}

function Conceptos() {
  const { data, error, cargando, recargar } = useApi('/pensiones/conceptos')
  const [form, setForm] = useState({ nombre: '', tipo: 'pension', descripcion: '' })
  const [saveError, setSaveError] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)
  const submit = async (event) => {
    event.preventDefault(); setSaveError(null); setMensaje(''); setGuardando(true)
    try {
      const response = await api.post('/pensiones/conceptos', form)
      setMensaje(response.mensaje); setForm({ nombre: '', tipo: 'pension', descripcion: '' }); await recargar()
      window.dispatchEvent(new Event('sge:catalogos:actualizar'))
    } catch (requestError) { setSaveError(requestError) } finally { setGuardando(false) }
  }
  const alternar = async (concept) => {
    setSaveError(null); setMensaje(''); setGuardando(true)
    try {
      const response = await api.put(`/pensiones/conceptos/${concept.id}`)
      setMensaje(response.mensaje); await recargar(); window.dispatchEvent(new Event('sge:catalogos:actualizar'))
    } catch (requestError) { setSaveError(requestError) } finally { setGuardando(false) }
  }
  const messages = Object.values(saveError?.errors || {}).flat()
  return (
    <div className="space-y-4">
      <Card><h2 className="mb-4 text-lg font-bold">Nuevo concepto de cobro</h2>
        {mensaje && <p role="status" className="mb-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">{mensaje}</p>}
        {saveError && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{messages[0] || saveError.message}</p>}
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-4">
          <label className="text-sm font-semibold">Nombre<input required maxLength="80" className={`${campo} mt-1 w-full`} value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></label>
          <label className="text-sm font-semibold">Tipo<select className={`${campo} mt-1 w-full`} value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}><option value="matricula">Matrícula</option><option value="pension">Pensión</option><option value="otro">Otro</option></select></label>
          <label className="text-sm font-semibold">Descripción<input maxLength="200" className={`${campo} mt-1 w-full`} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></label>
          <button disabled={guardando} className="self-end rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Agregar concepto</button>
        </form>
      </Card>
      <ErrorMsg error={error} />
      {cargando ? <Cargando /> : <Tabla filas={data || []} columnas={[
        { titulo: 'Concepto', render: (concept) => <strong>{concept.nombre}</strong> },
        { titulo: 'Tipo', render: (concept) => concept.tipo },
        { titulo: 'Descripción', render: (concept) => concept.descripcion || '—' },
        { titulo: 'Estado', render: (concept) => <Badge estado={concept.activo ? 'activo' : 'inactivo'} /> },
        { titulo: '', render: (concept) => <button disabled={guardando} onClick={() => alternar(concept)} className="text-xs font-semibold text-brand">{concept.activo ? 'Desactivar' : 'Activar'}</button> },
      ]} vacio="No hay conceptos registrados." />}
    </div>
  )
}

function Tarifas() {
  const { data: catalogos } = useApi('/catalogos')
  const [anio, setAnio] = useState('')
  const { data, error, cargando, recargar } = useApi('/pensiones/tarifas', { anio_escolar_id: anio })
  const [form, setForm] = useState({ anio_escolar_id: '', nivel_id: '', concepto_id: '', monto: '', numero_cuotas: 10, mes_inicio: 3, dia_vencimiento: 5 })
  const [saveError, setSaveError] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (!catalogos) return
    const activeYear = catalogos.anio_activo?.id || catalogos.anios?.find((year) => year.estado === 'planificado')?.id
    setForm((current) => ({
      ...current,
      anio_escolar_id: current.anio_escolar_id || String(activeYear || ''),
      nivel_id: current.nivel_id || String(catalogos.niveles?.[0]?.id || ''),
      concepto_id: current.concepto_id || String(catalogos.conceptos?.[0]?.id || ''),
    }))
  }, [catalogos])

  const submit = async (event) => {
    event.preventDefault(); setSaveError(null); setMensaje(''); setGuardando(true)
    try {
      const response = await api.post('/pensiones/tarifas', form)
      setMensaje(response.mensaje); await recargar()
    } catch (requestError) { setSaveError(requestError) } finally { setGuardando(false) }
  }
  const eliminar = async (tarifa) => {
    if (!window.confirm(`¿Eliminar la tarifa ${tarifa.concepto} · ${tarifa.nivel}?`)) return
    setSaveError(null); setMensaje(''); setGuardando(true)
    try {
      const response = await api.del(`/pensiones/tarifas/${tarifa.id}`)
      setMensaje(response.mensaje); await recargar()
    } catch (requestError) { setSaveError(requestError) } finally { setGuardando(false) }
  }
  const fieldErrors = Object.values(saveError?.errors || {}).flat()
  return (
    <div className="space-y-4">
      <Card><h2 className="mb-4 text-lg font-bold">Nueva tarifa</h2>
        {mensaje && <p role="status" className="mb-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">{mensaje}</p>}
        {saveError && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{fieldErrors[0] || saveError.message}</p>}
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm font-semibold">Año escolar<select required className={`${campo} mt-1 w-full`} value={form.anio_escolar_id} onChange={(e) => setForm({ ...form, anio_escolar_id: e.target.value })}>{catalogos?.anios?.map((year) => <option key={year.id} value={year.id}>{year.anio} · {year.estado}</option>)}</select></label>
          <label className="text-sm font-semibold">Nivel<select required className={`${campo} mt-1 w-full`} value={form.nivel_id} onChange={(e) => setForm({ ...form, nivel_id: e.target.value })}>{catalogos?.niveles?.map((level) => <option key={level.id} value={level.id}>{level.nombre}</option>)}</select></label>
          <label className="text-sm font-semibold">Concepto<select required className={`${campo} mt-1 w-full`} value={form.concepto_id} onChange={(e) => setForm({ ...form, concepto_id: e.target.value })}>{catalogos?.conceptos?.map((concept) => <option key={concept.id} value={concept.id}>{concept.nombre}</option>)}</select></label>
          <label className="text-sm font-semibold">Monto (S/)<input required type="number" min="0.01" max="99999" step="0.01" className={`${campo} mt-1 w-full`} value={form.monto} onChange={(e) => setForm({ ...form, monto: e.target.value })} /></label>
          <label className="text-sm font-semibold">Número de cuotas<input required type="number" min="1" max="12" className={`${campo} mt-1 w-full`} value={form.numero_cuotas} onChange={(e) => setForm({ ...form, numero_cuotas: e.target.value })} /></label>
          <label className="text-sm font-semibold">Mes de inicio<select className={`${campo} mt-1 w-full`} value={form.mes_inicio} onChange={(e) => setForm({ ...form, mes_inicio: e.target.value })}>{Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{new Date(2026, i).toLocaleDateString('es-PE', { month: 'long' })}</option>)}</select></label>
          <label className="text-sm font-semibold">Día de vencimiento<input required type="number" min="1" max="31" className={`${campo} mt-1 w-full`} value={form.dia_vencimiento} onChange={(e) => setForm({ ...form, dia_vencimiento: e.target.value })} /></label>
          <button disabled={guardando || !catalogos?.anios?.length || !catalogos?.niveles?.length || !catalogos?.conceptos?.length} className="self-end rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Guardar tarifa</button>
        </form>
      </Card>
      <Card><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">Tarifas registradas</h2><label className="text-sm font-semibold">Año<select className={`${campo} ml-2`} value={anio} onChange={(e) => setAnio(e.target.value)}><option value="">Año activo</option>{catalogos?.anios?.map((year) => <option key={year.id} value={year.id}>{year.anio}</option>)}</select></label></div>
        <ErrorMsg error={error} />{cargando ? <Cargando /> : <Tabla filas={data || []} columnas={[
          { titulo: 'Nivel', render: (tariff) => tariff.nivel },
          { titulo: 'Concepto', render: (tariff) => tariff.concepto },
          { titulo: 'Monto', derecha: true, render: (tariff) => soles(tariff.monto) },
          { titulo: 'Cuotas', derecha: true, render: (tariff) => tariff.numero_cuotas },
          { titulo: 'Inicio', render: (tariff) => tariff.mes_inicio },
          { titulo: 'Vence día', derecha: true, render: (tariff) => tariff.dia_vencimiento },
          { titulo: '', render: (tariff) => <button disabled={guardando} onClick={() => eliminar(tariff)} className="text-xs font-semibold text-red-700">Eliminar</button> },
        ]} vacio="No hay tarifas configuradas para este año." />}
      </Card>
    </div>
  )
}

export default function Pensiones() {
  const { puede } = useAuth()
  const [search, setSearch] = useSearchParams()
  const tabs = [
    { key: 'deudas', label: 'Deudas', visible: puede('deudas.ver') },
    { key: 'conceptos', label: 'Conceptos de cobro', visible: puede('pensiones.gestionar') },
    { key: 'tarifas', label: 'Tarifas', visible: puede('pensiones.gestionar') },
  ].filter((tab) => tab.visible)
  const selected = search.get('tab')
  const tab = tabs.find((item) => item.key === selected)?.key || tabs[0]?.key

  if (!tabs.length) return <p role="alert" className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">No tiene permisos para consultar tesorería.</p>
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Tesorería</h1>
      <div role="tablist" aria-label="Tesorería" className="flex flex-wrap gap-1">
        {tabs.map((item) => <button key={item.key} role="tab" aria-selected={tab === item.key} onClick={() => setSearch({ tab: item.key })} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === item.key ? 'bg-brand text-white' : 'bg-white text-muted ring-1 ring-slate-200 hover:bg-slate-50'}`}>{item.label}</button>)}
      </div>
      <Card>{tab === 'deudas' ? <Deudas /> : tab === 'conceptos' ? <Conceptos /> : <Tarifas />}</Card>
    </div>
  )
}
