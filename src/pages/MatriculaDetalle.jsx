import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Printer } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { Badge, Card, Cargando, ErrorMsg, campo, useApi } from '../components/ui.jsx'
import { api, soles } from '../lib/api.js'

export default function MatriculaDetalle() {
  const { id } = useParams()
  const { puede } = useAuth()
  const { data: matricula, error, cargando, recargar } = useApi(`/matriculas/${id}`)
  const [motivo, setMotivo] = useState('')
  const [seccionId, setSeccionId] = useState('')
  const [errorAccion, setErrorAccion] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)

  const action = async (path, body = {}) => {
    setErrorAccion(null); setMensaje(''); setEnviando(true)
    try {
      const response = await api.post(`/matriculas/${id}/${path}`, body)
      setMensaje(response.mensaje)
      setMotivo(''); setSeccionId('')
      await recargar()
    } catch (actionError) { setErrorAccion(actionError) } finally { setEnviando(false) }
  }

  const confirmar = () => {
    if (window.confirm('¿Confirmar esta matrícula y generar las cuotas según las tarifas configuradas?')) action('confirmar')
  }
  const cerrar = (accion, texto) => {
    if (motivo.trim().length < 5) {
      setErrorAccion({ message: 'El motivo debe tener al menos 5 caracteres.' })
      return
    }
    if (window.confirm(texto)) action(accion, { motivo })
  }
  const cambiarSeccion = (event) => {
    event.preventDefault()
    if (!seccionId) return
    if (window.confirm('¿Cambiar la matrícula a la sección seleccionada?')) action('cambiar-seccion', { seccion_id: Number(seccionId) })
  }

  if (cargando) return <Cargando />

  return (
    <div className="space-y-4">
      <Link to="/sistema/matriculas" className="inline-flex items-center gap-2 text-sm font-semibold text-brand"><ArrowLeft size={16} /> Matrículas</Link>
      <ErrorMsg error={error} />
      {mensaje && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{mensaje}</p>}
      <ErrorMsg error={errorAccion} />
      {matricula && (
        <>
          <Card className="bg-hero">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-600">Ficha de matrícula · Año {matricula.anio}</p>
                <h1 className="mt-1 text-2xl font-extrabold text-navy-900">{matricula.codigo}</h1>
                <p className="mt-2 text-sm text-slate-700">{matricula.alumno.nombre} · Código {matricula.alumno.codigo} · DNI {matricula.alumno.dni}</p>
              </div>
              <div className="flex items-center gap-3"><Badge estado={matricula.estado} /><button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold ring-1 ring-slate-200"><Printer size={16} /> Imprimir / PDF</button></div>
            </div>
            <dl className="mt-5 grid gap-4 rounded-xl bg-white/80 p-4 sm:grid-cols-2">
              <Info label="Nivel / grado / sección" value={`${matricula.seccion.nombre} · Turno ${matricula.turno === 'manana' ? 'mañana' : 'tarde'}`} />
              <Info label="Tipo y fecha" value={`${matricula.tipo} · ${matricula.fecha}`} />
              <Info label="Fecha de nacimiento" value={matricula.fecha_nacimiento || '—'} />
              <Info label="Apoderados" value={matricula.apoderados?.map((apoderado) => `${apoderado.nombre} (${apoderado.parentesco}, ${apoderado.telefono || '—'})`).join('; ') || '—'} />
              {matricula.observacion && <Info label="Observación" value={matricula.observacion} />}
              {matricula.documento_url && <div><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">Documento</dt><dd className="mt-1"><a href={matricula.documento_url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand underline">Ver documento de matrícula</a></dd></div>}
            </dl>
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-bold">Cronograma de pagos</h2>
            {matricula.cuotas?.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead><tr className="border-b border-slate-200 text-muted"><th className="px-3 py-2">Concepto</th><th className="px-3 py-2">Vencimiento</th><th className="px-3 py-2 text-right">Monto</th><th className="px-3 py-2 text-right">Saldo</th><th className="px-3 py-2">Estado</th></tr></thead>
                  <tbody>{matricula.cuotas.map((cuota) => <tr key={cuota.id} className="border-b border-slate-100 last:border-0"><td className="px-3 py-2">{cuota.descripcion}</td><td className="px-3 py-2">{cuota.fecha_vencimiento}</td><td className="px-3 py-2 text-right tabular-nums">{soles(cuota.monto)}</td><td className="px-3 py-2 text-right tabular-nums">{soles(cuota.saldo)}</td><td className="px-3 py-2"><Badge estado={cuota.estado} /></td></tr>)}</tbody>
                </table>
              </div>
            ) : <p className="text-sm text-slate-500">Esta matrícula no tiene cuotas generadas.</p>}
          </Card>

          {puede('matriculas.gestionar') && ['pre_matricula', 'confirmada'].includes(matricula.estado) && (
            <Card className="print:hidden">
              <h2 className="mb-4 text-lg font-bold">Acciones</h2>
              <div className="space-y-5">
                {matricula.estado === 'pre_matricula' && (
                  <div className="flex flex-wrap gap-3">
                    <button disabled={enviando} onClick={confirmar} className="rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Confirmar y generar cuotas</button>
                    <div className="flex flex-wrap gap-2">
                      <label><span className="sr-only">Motivo de anulación</span><input className={campo} minLength="5" maxLength="255" placeholder="Motivo de anulación" value={motivo} onChange={(event) => setMotivo(event.target.value)} /></label>
                      <button disabled={enviando} onClick={() => cerrar('anular', '¿Anular esta prematrícula?')} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Anular prematrícula</button>
                    </div>
                  </div>
                )}
                {matricula.estado === 'confirmada' && (
                  <div className="flex flex-wrap gap-2">
                    <label><span className="sr-only">Motivo del retiro</span><input className={campo} minLength="5" maxLength="255" placeholder="Motivo del retiro" value={motivo} onChange={(event) => setMotivo(event.target.value)} /></label>
                    <button disabled={enviando} onClick={() => cerrar('retirar', '¿Confirmar el retiro del alumno? Se anularán las cuotas futuras no pagadas.')} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Registrar retiro</button>
                  </div>
                )}
                {!!matricula.secciones_disponibles?.length && (
                  <form onSubmit={cambiarSeccion} className="flex flex-wrap gap-2">
                    <label><span className="sr-only">Cambiar a otra sección</span><select required className={campo} value={seccionId} onChange={(event) => setSeccionId(event.target.value)}><option value="">Seleccione otra sección</option>{matricula.secciones_disponibles.map((section) => <option key={section.id} value={section.id} disabled={section.vacantes <= 0}>{section.nombre} · {section.vacantes} vacantes</option>)}</select></label>
                    <button disabled={!seccionId || enviando} className="rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-slate-300 disabled:opacity-60">Cambiar sección</button>
                  </form>
                )}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  )
}

function Info({ label, value }) {
  return <div><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</dt><dd className="mt-1 text-sm font-semibold text-slate-800">{value}</dd></div>
}
