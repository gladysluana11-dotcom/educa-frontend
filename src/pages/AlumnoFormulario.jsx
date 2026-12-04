import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { api } from '../lib/api.js'
import { Card, Cargando, ErrorMsg, campo } from '../components/ui.jsx'
import CloudinaryUpload from '../components/CloudinaryUpload.jsx'

const parentescos = ['Padre', 'Madre', 'Tutor', 'Abuelo(a)', 'Tío(a)', 'Hermano(a)', 'Otro']
const vacio = {
  dni: '', nombres: '', apellidos: '', fecha_nacimiento: '', sexo: 'F', direccion: '', telefono: '', foto_url: '',
  apo_dni: '', apo_nombres: '', apo_apellidos: '', apo_telefono: '', apo_email: '', apo_parentesco: 'Padre',
}

function Field({ name, label, error, required = false, children }) {
  return (
    <label className="block text-xs font-semibold text-slate-700">
      {label}{required && <span aria-hidden="true"> *</span>}
      {children}
      {error?.[name]?.[0] && <span className="mt-1 block text-xs font-medium text-red-700">{error[name][0]}</span>}
    </label>
  )
}

export default function AlumnoFormulario() {
  const { id } = useParams()
  const navigate = useNavigate()
  const editar = !!id
  const [form, setForm] = useState(vacio)
  const [cargando, setCargando] = useState(editar)
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    if (!editar) return
    api.get(`/alumnos/${id}`)
      .then(({ data }) => setForm({
        dni: data.dni, nombres: data.nombres, apellidos: data.apellidos,
        fecha_nacimiento: data.fecha_nacimiento, sexo: data.sexo, direccion: data.direccion || '',
        telefono: data.telefono || '', estado: data.estado,
        foto_url: data.foto_url || '',
      }))
      .catch(setError)
      .finally(() => setCargando(false))
  }, [editar, id])

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  const submit = async (event) => {
    event.preventDefault()
    setEnviando(true); setError(null)
    try {
      const result = editar
        ? await api.put(`/alumnos/${id}`, form)
        : await api.post('/alumnos', form)
      navigate(`/sistema/estudiantes/${editar ? id : result.data.id}`, {
        replace: true, state: { mensaje: result.mensaje },
      })
    } catch (requestError) {
      setError(requestError)
      setEnviando(false)
    }
  }

  if (cargando) return <Cargando />

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <Link to={editar ? `/sistema/estudiantes/${id}` : '/sistema/estudiantes'} className="inline-flex items-center gap-2 text-sm font-semibold text-brand">
        <ArrowLeft size={16} /> Volver
      </Link>
      <h1 className="text-xl font-bold">{editar ? 'Editar alumno' : 'Registrar alumno'}</h1>
      <ErrorMsg error={error} />
      <form onSubmit={submit} className="space-y-4">
        <Card>
          <h2 className="mb-4 text-lg font-bold">Datos del alumno</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="DNI" name="dni" error={error?.errors} required><input required inputMode="numeric" maxLength="8" pattern="[0-9]{8}" placeholder="8 dígitos" className={`${campo} mt-1 w-full`} value={form.dni} onChange={update('dni')} /></Field>
            <Field label="Nombres" name="nombres" error={error?.errors} required><input required maxLength="80" placeholder="Nombres del alumno" className={`${campo} mt-1 w-full`} value={form.nombres} onChange={update('nombres')} /></Field>
            <Field label="Apellidos" name="apellidos" error={error?.errors} required><input required maxLength="80" placeholder="Apellidos del alumno" className={`${campo} mt-1 w-full`} value={form.apellidos} onChange={update('apellidos')} /></Field>
            <Field label="Fecha de nacimiento" name="fecha_nacimiento" error={error?.errors} required><input required type="date" max={new Date().toISOString().slice(0, 10)} className={`${campo} mt-1 w-full`} value={form.fecha_nacimiento} onChange={update('fecha_nacimiento')} /></Field>
            <Field label="Sexo" name="sexo" error={error?.errors} required><select required className={`${campo} mt-1 w-full`} value={form.sexo} onChange={update('sexo')}><option value="F">Femenino</option><option value="M">Masculino</option></select></Field>
            <Field label="Teléfono" name="telefono" error={error?.errors}><input maxLength="15" className={`${campo} mt-1 w-full`} value={form.telefono} onChange={update('telefono')} /></Field>
            <Field label="Dirección" name="direccion" error={error?.errors}><input maxLength="200" className={`${campo} mt-1 w-full`} value={form.direccion} onChange={update('direccion')} /></Field>
            <CloudinaryUpload label="Foto del alumno" value={form.foto_url} onChange={(foto_url) => { setForm((current) => ({ ...current, foto_url })); setError(null) }} error={error?.errors?.foto_url?.[0]} />
            {editar && <Field label="Estado" name="estado" error={error?.errors}><select className={`${campo} mt-1 w-full`} value={form.estado} onChange={update('estado')}>{['activo', 'retirado', 'egresado', 'inactivo'].map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}</select></Field>}
          </div>
        </Card>
        {!editar && (
          <Card>
            <h2 className="mb-1 text-lg font-bold">Apoderado principal</h2>
            <p className="mb-4 text-sm text-muted">Será vinculado como responsable de pago. Si su DNI ya está registrado, se usará la ficha existente.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="DNI" name="apo_dni" error={error?.errors} required><input required inputMode="numeric" maxLength="8" pattern="[0-9]{8}" placeholder="8 dígitos" className={`${campo} mt-1 w-full`} value={form.apo_dni} onChange={update('apo_dni')} /></Field>
              <Field label="Nombres" name="apo_nombres" error={error?.errors} required><input required maxLength="80" placeholder="Nombres del apoderado" className={`${campo} mt-1 w-full`} value={form.apo_nombres} onChange={update('apo_nombres')} /></Field>
              <Field label="Apellidos" name="apo_apellidos" error={error?.errors} required><input required maxLength="80" placeholder="Apellidos del apoderado" className={`${campo} mt-1 w-full`} value={form.apo_apellidos} onChange={update('apo_apellidos')} /></Field>
              <Field label="Teléfono" name="apo_telefono" error={error?.errors} required><input required maxLength="15" placeholder="Teléfono de contacto" className={`${campo} mt-1 w-full`} value={form.apo_telefono} onChange={update('apo_telefono')} /></Field>
              <Field label="Correo" name="apo_email" error={error?.errors}><input type="email" maxLength="150" className={`${campo} mt-1 w-full`} value={form.apo_email} onChange={update('apo_email')} /></Field>
              <Field label="Parentesco" name="apo_parentesco" error={error?.errors} required><select required className={`${campo} mt-1 w-full`} value={form.apo_parentesco} onChange={update('apo_parentesco')}>{parentescos.map((relation) => <option key={relation}>{relation}</option>)}</select></Field>
            </div>
          </Card>
        )}
        <div className="flex gap-3">
          <button disabled={enviando} className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{enviando ? 'Guardando…' : 'Guardar alumno'}</button>
          <Link to={editar ? `/sistema/estudiantes/${id}` : '/sistema/estudiantes'} className="rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-slate-300">Cancelar</Link>
        </div>
      </form>
    </div>
  )
}
