import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, Edit3, Plus, Wallet, UserRoundPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { Badge, Card, Cargando, ErrorMsg, campo, useApi } from '../components/ui.jsx'
import { api, soles } from '../lib/api.js'

const relaciones = ['Padre', 'Madre', 'Tutor', 'Abuelo(a)', 'Tío(a)', 'Hermano(a)', 'Otro']
const guardianInitial = { dni: '', nombres: '', apellidos: '', telefono: '', email: '', parentesco: 'Madre', es_responsable_pago: false }

function ValidationErrors({ error }) {
  if (!error) return null
  const entries = Object.entries(error.errors || {})
  return <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
    {entries.length ? <ul className="list-inside list-disc">{entries.flatMap(([field, messages]) => messages.map((message, index) => <li key={`${field}-${index}`}>{message}</li>))}</ul> : error.message}
  </div>
}

export default function AlumnoDetalle() {
  const { id } = useParams()
  const location = useLocation()
  const { puede } = useAuth()
  const { data: alumno, error, cargando, recargar } = useApi(`/alumnos/${id}`)
  const { data: cuenta, error: cuentaError, cargando: cuentaCargando, recargar: recargarCuenta } = useApi(`/alumnos/${id}/estado-cuenta`)
  const [mostrarApoderado, setMostrarApoderado] = useState(false)
  const [apoderado, setApoderado] = useState(guardianInitial)
  const [accessEmails, setAccessEmails] = useState({})
  const [errorAccion, setErrorAccion] = useState(null)
  const [mensaje, setMensaje] = useState(location.state?.mensaje || '')
  const [guardando, setGuardando] = useState(false)

  const actualizar = async (fn, success) => {
    setErrorAccion(null); setMensaje(''); setGuardando(true)
    try {
      const result = await fn()
      setMensaje(result.mensaje || success)
      await Promise.all([recargar(), recargarCuenta()])
      return true
    } catch (actionError) {
      setErrorAccion(actionError)
      return false
    } finally { setGuardando(false) }
  }

  const agregar = async (event) => {
    event.preventDefault()
    const success = await actualizar(() => api.post(`/alumnos/${id}/apoderados`, apoderado), 'Apoderado vinculado.')
    if (success) { setApoderado(guardianInitial); setMostrarApoderado(false) }
  }

  const quitar = (guardian) => {
    if (!window.confirm(`¿Desvincular a ${guardian.nombre} de este alumno?`)) return
    actualizar(() => api.del(`/alumnos/${id}/apoderados/${guardian.id}`), 'Apoderado desvinculado.')
  }

  const crearAcceso = (guardian) => {
    const email = accessEmails[guardian.id] || guardian.email || ''
    actualizar(() => api.post(`/apoderados/${guardian.id}/acceso`, { email }), 'Acceso creado.')
  }

  if (cargando) return <Cargando />

  return (
    <div className="space-y-4">
      <Link to="/sistema/estudiantes" className="inline-flex items-center gap-2 text-sm font-semibold text-brand"><ArrowLeft size={16} /> Alumnos</Link>
      <ErrorMsg error={error} />
      {alumno && (
        <>
          {mensaje && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{mensaje}</p>}
          <ValidationErrors error={errorAccion} />
          <Card className="bg-hero">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-extrabold">{alumno.nombre}</h1><Badge estado={alumno.estado} /></div>
                <p className="mt-2 text-sm text-slate-600">Código: <strong>{alumno.codigo}</strong> · DNI: {alumno.dni} · Nacimiento: {alumno.fecha_nacimiento} · Sexo: {alumno.sexo === 'F' ? 'Femenino' : 'Masculino'}</p>
                <p className="mt-1 text-sm text-slate-600">{alumno.direccion || 'Dirección no registrada'}{alumno.telefono ? ` · Tel. ${alumno.telefono}` : ''}</p>
              </div>
              {alumno.foto_url && <img src={alumno.foto_url} alt={`Foto de ${alumno.nombre}`} className="h-24 w-24 rounded-lg border border-slate-200 object-cover" />}
              <div className="flex flex-wrap gap-2">
                {puede('alumnos.gestionar') && <Link to={`/sistema/estudiantes/${id}/editar`} className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-navy-900 ring-1 ring-slate-200"><Edit3 size={15} /> Editar</Link>}
                {puede('matriculas.gestionar') && alumno.estado === 'activo' && (
                  <Link to={`/sistema/matriculas/nueva?alumno_id=${id}`} className="inline-flex items-center gap-2 rounded-lg bg-activo px-3 py-2 text-sm font-bold text-white"><Plus size={15} /> Matricular</Link>
                )}
              </div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-white/80 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Matrícula actual</p>
                {alumno.matricula_actual ? <p className="mt-1 font-bold">{alumno.matricula_actual.seccion} <Badge estado={alumno.matricula_actual.estado} /></p> : <p className="mt-1 text-sm text-slate-500">Sin matrícula vigente en el año activo.</p>}
              </div>
              <div className="rounded-xl bg-white/80 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Estado de cuenta</p>
                {cuentaCargando ? <p className="mt-1 text-sm">Cargando…</p> : cuentaError ? <p className="mt-1 text-sm text-red-700">{cuentaError.message}</p> : (
                  <p className="mt-1 font-bold">{soles((cuenta?.matriculas || []).flatMap((matricula) => matricula.cuotas).reduce((sum, cuota) => sum + Number(cuota.saldo || 0), 0))} pendiente</p>
                )}
              </div>
            </div>
          </Card>

          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Apoderados</h2>
              {puede('alumnos.gestionar') && <button onClick={() => setMostrarApoderado(!mostrarApoderado)} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-brand ring-1 ring-slate-200"><UserRoundPlus size={16} /> Agregar apoderado</button>}
            </div>
            {alumno.apoderados.length ? (
              <div className="space-y-3">
                {alumno.apoderados.map((guardian) => (
                  <div key={guardian.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 p-4">
                    <div><p className="font-semibold">{guardian.nombre}</p><p className="mt-1 text-sm text-slate-500">DNI {guardian.dni} · {guardian.parentesco} · Tel. {guardian.telefono || '—'}{guardian.es_responsable_pago ? ' · Responsable de pago' : ''}</p></div>
                    <div className="flex flex-wrap items-center gap-2">
                      {guardian.acceso ? <span className="text-sm text-slate-600">Acceso: {guardian.acceso}</span> : puede('alumnos.gestionar') && (
                        <form onSubmit={(event) => { event.preventDefault(); crearAcceso(guardian) }} className="flex gap-2">
                          <label><span className="sr-only">Correo para crear acceso de {guardian.nombre}</span><input type="email" required placeholder={guardian.email || 'Correo electrónico'} value={accessEmails[guardian.id] ?? guardian.email ?? ''} onChange={(event) => setAccessEmails({ ...accessEmails, [guardian.id]: event.target.value })} className={`${campo} w-52`} /></label>
                          <button disabled={guardando} className="rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white disabled:opacity-60">Crear acceso</button>
                        </form>
                      )}
                      {puede('alumnos.gestionar') && <button onClick={() => quitar(guardian)} disabled={guardando} className="rounded-lg px-3 py-2 text-xs font-semibold text-red-700 ring-1 ring-red-200 disabled:opacity-60">Quitar</button>}
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-slate-500">No hay apoderados registrados.</p>}
            {mostrarApoderado && (
              <form onSubmit={agregar} className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                {[
                  ['dni', 'DNI', '8'], ['nombres', 'Nombres', '80'], ['apellidos', 'Apellidos', '80'],
                  ['telefono', 'Teléfono', '15'], ['email', 'Correo', '150'],
                ].map(([key, label, max]) => <label key={key} className="text-sm font-semibold">{label}<input required={key !== 'email'} type={key === 'email' ? 'email' : 'text'} maxLength={max} value={apoderado[key]} onChange={(event) => setApoderado({ ...apoderado, [key]: event.target.value })} className={`${campo} mt-1 w-full`} /></label>)}
                <label className="text-sm font-semibold">Parentesco<select className={`${campo} mt-1 w-full`} value={apoderado.parentesco} onChange={(event) => setApoderado({ ...apoderado, parentesco: event.target.value })}>{relaciones.map((relation) => <option key={relation}>{relation}</option>)}</select></label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={apoderado.es_responsable_pago} onChange={(event) => setApoderado({ ...apoderado, es_responsable_pago: event.target.checked })} /> Responsable de pago</label>
                <div className="flex gap-2 sm:col-span-2"><button disabled={guardando} className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white">Vincular</button><button type="button" onClick={() => setMostrarApoderado(false)} className="rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-slate-300">Cancelar</button></div>
              </form>
            )}
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-bold">Historial de matrículas</h2>
            {alumno.matriculas.length ? <div className="space-y-3">{alumno.matriculas.map((matricula) => (
              <Link key={matricula.id} to={`/sistema/matriculas/${matricula.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 p-3 hover:bg-slate-50">
                <span><strong>{matricula.codigo}</strong> · {matricula.anio} · {matricula.seccion}</span><Badge estado={matricula.estado} />
              </Link>
            ))}</div> : <p className="text-sm text-slate-500">Sin matrículas registradas.</p>}
          </Card>
        </>
      )}
    </div>
  )
}
