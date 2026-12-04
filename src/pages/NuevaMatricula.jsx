import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, ErrorMsg, campo, useApi } from '../components/ui.jsx'
import { AlumnoPicker, BtnPrimario, BtnSec, Campo } from '../components/forms.jsx'
import { api } from '../lib/api.js'
import CloudinaryUpload from '../components/CloudinaryUpload.jsx'

export default function NuevaMatricula() {
  const nav = useNavigate()
  const { data: cat } = useApi('/catalogos')
  const [alumno, setAlumno] = useState(null)
  const [sp] = useSearchParams()
  const [f, setF] = useState({ seccion_id: '', fecha: new Date().toISOString().slice(0, 10), tipo: 'nueva', observacion: '', documento_url: '', confirmar_ahora: true })
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const errorCampo = (key) => error?.errors?.[key]?.[0]

  useEffect(() => {
    const alumnoId = sp.get('alumno_id')
    if (!alumnoId) return
    api.get(`/alumnos/${alumnoId}`)
      .then(({ data }) => setAlumno({ ...data, nombre: data.nombre }))
      .catch(setError)
  }, [sp])

  const enviar = async (e) => {
    e.preventDefault(); setEnviando(true); setError(null)
    try { const r = await api.post('/matriculas', { ...f, alumno_id: alumno.id }); alert(r.mensaje); nav('/sistema/matriculas') }
    catch (err) { setError(err); setEnviando(false) }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-xl font-bold">Nueva matrícula</h1>
      <Card>
        <form onSubmit={enviar} className="space-y-4">
          <h2 className="text-lg font-bold text-navy-900">{alumno ? '2. Datos de la matrícula' : '1. Buscar alumno'}</h2>
          <Campo etiqueta="Estudiante" requerido error={errorCampo('alumno_id')}>
            {alumno ? (
              <div className="flex items-center justify-between rounded-lg bg-blue-50 px-3 py-2 text-sm">
                <span className="font-semibold">{alumno.nombre} · {alumno.codigo} · DNI {alumno.dni}</span>
                <button type="button" className="text-brand" onClick={() => setAlumno(null)}>Cambiar</button>
              </div>
            ) : <AlumnoPicker onSelect={setAlumno} />}
          </Campo>
          <Campo etiqueta="Sección (año · grado · sección · vacantes disponibles)" requerido error={errorCampo('seccion_id')}>
            <select required className={`${campo} w-full`} value={f.seccion_id} onChange={set('seccion_id')}>
              <option value="">Elige una sección</option>
              {(cat?.secciones || []).map((s) => <option key={s.id} value={s.id} disabled={s.vacantes <= 0}>{s.nombre} · {s.vacantes} vacantes</option>)}
            </select>
          </Campo>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Tipo" requerido error={errorCampo('tipo')}>
              <select required className={`${campo} w-full`} value={f.tipo} onChange={set('tipo')}>
                <option value="nueva">Nueva</option><option value="ratificacion">Ratificación</option><option value="traslado">Traslado</option>
              </select>
            </Campo>
            <Campo etiqueta="Fecha" requerido error={errorCampo('fecha')}><input required type="date" className={`${campo} w-full`} value={f.fecha} onChange={set('fecha')} /></Campo>
          </div>
          <Campo etiqueta="Observación" error={errorCampo('observacion')}><input maxLength={255} className={`${campo} w-full`} value={f.observacion} onChange={set('observacion')} /></Campo>
          <CloudinaryUpload label="Documento de matrícula" value={f.documento_url} onChange={(documento_url) => { setF((current) => ({ ...current, documento_url })); setError(null) }} error={errorCampo('documento_url')} />
          <p className="text-xs text-muted">RN-04: un alumno solo puede tener una matrícula vigente por año. RN-05: no se permite exceder las vacantes de la sección.</p>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={f.confirmar_ahora} onChange={set('confirmar_ahora')} /> Confirmar inmediatamente y generar el cronograma de cuotas (RN-06)</label>
          <ErrorMsg error={error} />
          <div className="flex gap-3">
            <BtnPrimario disabled={!alumno || enviando}>{enviando ? 'Guardando…' : 'Registrar matrícula'}</BtnPrimario>
            <BtnSec onClick={() => nav('/sistema/matriculas')}>Cancelar</BtnSec>
          </div>
        </form>
      </Card>
    </div>
  )
}
