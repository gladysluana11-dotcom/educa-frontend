import { cloneElement, useEffect, useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, CheckCircle2, GraduationCap, Send } from 'lucide-react'
import { api } from '../lib/api.js'

const cardClass = 'rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm'
const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink placeholder:text-slate-400'
const labelClass = 'block text-sm font-semibold text-slate-700'

function PageHeading({ eyebrow, title, children, level = 1 }) {
  const Heading = level === 2 ? 'h2' : 'h1'
  return (
    <div className="mb-8 max-w-3xl">
      {eyebrow && <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.18em] text-brand">{eyebrow}</p>}
      <Heading className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">{title}</Heading>
      {children && <p className="mt-3 text-base leading-7 text-slate-600">{children}</p>}
    </div>
  )
}

function Loading({ text = 'Cargando información…' }) {
  return <p role="status" className="py-8 text-sm text-slate-500">{text}</p>
}

function LoadError({ error }) {
  return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error?.message || 'No se pudo cargar la información. Inténtelo nuevamente más tarde.'}</p>
}

function usePublicData(path) {
  const [state, setState] = useState({ loading: true, data: null, error: null })
  useEffect(() => {
    let active = true
    api.get(path)
      .then((response) => { if (active) setState({ loading: false, data: response.data, error: null }) })
      .catch((error) => { if (active) setState({ loading: false, data: null, error }) })
    return () => { active = false }
  }, [path])
  return state
}

function Fecha({ value }) {
  if (!value) return null
  const day = value.slice(0, 10)
  const fecha = new Date(`${day}T12:00:00`)
  return <span>{Number.isNaN(fecha.getTime()) ? day : fecha.toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
}

function ComunicadoCard({ comunicado }) {
  return (
    <article className={`${cardClass} flex h-full flex-col`}>
      <div className="mb-4 grid size-11 place-items-center rounded-xl bg-blue-50 text-brand"><CalendarDays size={20} /></div>
      <p className="mb-2 text-xs font-semibold text-slate-500"><Fecha value={comunicado.fecha} /></p>
      <h2 className="text-lg font-bold leading-snug text-navy-900">{comunicado.titulo}</h2>
      <p className="mt-3 flex-1 whitespace-pre-line text-sm leading-6 text-slate-600">{comunicado.contenido?.length > 160 ? `${comunicado.contenido.slice(0, 160).trimEnd()}…` : comunicado.contenido}</p>
      <Link to={`/comunicados/${comunicado.id}`} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand hover:text-navy-800">
        Leer más <ArrowRight size={16} />
      </Link>
    </article>
  )
}

export function Inicio() {
  const { colegio } = useOutletContext()
  const niveles = usePublicData('/publico/niveles')
  const comunicados = usePublicData('/publico/comunicados')
  const anioAdmision = new Date().getFullYear() + (new Date().getMonth() >= 8 ? 1 : 0)

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-hero">
        <div className="absolute -right-20 -top-32 -z-10 size-96 rounded-full bg-white/40 blur-2xl" aria-hidden="true" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:py-24 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/70 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-navy-800">
              <SchoolMark /> Educación con propósito
            </p>
            <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-navy-900 sm:text-5xl lg:text-6xl">
              {colegio?.nombre || 'Colegio Salesian Innova'}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-700">{colegio?.lema || 'Formación integral con valores y tecnología.'}</p>
            <Link to="/admision" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-activo px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-900/15 hover:brightness-95">
              Solicitar admisión {anioAdmision}<ArrowRight size={17} />
            </Link>
          </div>
          <div className="hidden justify-center lg:flex" aria-hidden="true">
            <div className="relative grid size-72 place-items-center rounded-[3rem] bg-gradient-to-br from-navy-900 via-blue-700 to-brand shadow-2xl shadow-blue-900/25">
              <div className="absolute inset-5 rounded-[2.4rem] border border-white/25" />
              <div className="grid size-32 place-items-center rounded-[2rem] bg-white/15 text-white backdrop-blur-sm"><GraduationCap size={76} strokeWidth={1.4} /></div>
              <span className="absolute -bottom-5 -left-7 rounded-2xl border border-white/70 bg-white px-5 py-3 text-sm font-bold text-navy-900 shadow-xl">Aprender · Crecer · Servir</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:py-16">
        <PageHeading level={2} eyebrow="Nuestra propuesta" title="Aprendizaje para cada etapa">
          Formación integral con valores y tecnología para cada nivel educativo.
        </PageHeading>
        {niveles.loading ? <Loading /> : niveles.error ? <LoadError error={niveles.error} /> : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {niveles.data?.map((nivel) => (
              <article key={nivel.id} className={cardClass}>
                <div className="mb-4 grid size-11 place-items-center rounded-xl bg-blue-50 text-brand"><BookOpen size={21} /></div>
                <h2 className="text-xl font-bold text-navy-900">{nivel.nombre}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">Formación integral con valores y tecnología para el nivel {nivel.nombre.toLowerCase()}.</p>
                <Link to="/niveles" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand">Conoce nuestros niveles <ArrowRight size={16} /></Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <PageHeading level={2} eyebrow="Mantente informado" title="Últimos comunicados" />
            <Link to="/comunicados" className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-brand">Ver todos <ArrowRight size={16} /></Link>
          </div>
          {comunicados.loading ? <Loading /> : comunicados.error ? <LoadError error={comunicados.error} /> : comunicados.data?.length ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {comunicados.data.slice(0, 3).map((comunicado) => <ComunicadoCard key={comunicado.id} comunicado={comunicado} />)}
            </div>
          ) : <p className="text-sm text-slate-500">No hay comunicados publicados.</p>}
        </div>
      </section>
    </div>
  )
}

function SchoolMark() {
  return <span className="grid size-5 place-items-center rounded-full bg-brand text-white"><GraduationCap size={13} /></span>
}

export function Nosotros() {
  const { colegio } = useOutletContext()
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:py-16">
      <PageHeading eyebrow="Quiénes somos" title="Nosotros">{colegio?.nombre || 'Colegio Salesian Innova'}</PageHeading>
      <div className="grid gap-5 md:grid-cols-2">
        <article className={`${cardClass} bg-gradient-to-br from-white to-blue-50`}>
          <h2 className="text-xl font-bold text-navy-900">Misión</h2>
          <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">{colegio?.mision || 'Información institucional no disponible.'}</p>
        </article>
        <article className={`${cardClass} bg-gradient-to-br from-white to-indigo-50`}>
          <h2 className="text-xl font-bold text-navy-900">Visión</h2>
          <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">{colegio?.vision || 'Información institucional no disponible.'}</p>
        </article>
      </div>
      <article className={`${cardClass} mt-5`}>
        <h2 className="text-xl font-bold text-navy-900">Datos institucionales</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <InstitutionData label="Dirección" value={[colegio?.direccion, colegio?.distrito].filter(Boolean).join(', ')} />
          {colegio?.codigo_modular && <InstitutionData label="Código modular" value={colegio.codigo_modular} />}
          {colegio?.director && <InstitutionData label="Dirección general" value={colegio.director} />}
        </dl>
      </article>
    </section>
  )
}

function InstitutionData({ label, value }) {
  return <div><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</dt><dd className="mt-1 text-sm font-semibold text-navy-900">{value || 'Información no disponible.'}</dd></div>
}

export function Niveles() {
  const { loading, data, error } = usePublicData('/publico/niveles')
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:py-16">
      <PageHeading eyebrow="Propuesta educativa" title="Niveles educativos">Conoce las etapas de formación y las áreas curriculares que acompañan el desarrollo de nuestros estudiantes.</PageHeading>
      {loading ? <Loading /> : error ? <LoadError error={error} /> : data?.length ? (
        <div className="space-y-5">
          {data.map((nivel) => (
            <article key={nivel.id} className={`${cardClass} grid gap-6 md:grid-cols-[minmax(12rem,0.7fr)_1fr_1fr]`}>
              <div><p className="mb-2 text-xs font-bold uppercase tracking-wider text-brand">Nivel educativo</p><h2 className="text-2xl font-extrabold text-navy-900">{nivel.nombre}</h2></div>
              <div><h3 className="font-bold text-slate-800">Grados</h3><p className="mt-2 text-sm leading-6 text-slate-600">{nivel.grados?.map((grado) => grado.nombre).join(', ') || 'Información no disponible.'}</p></div>
              <div><h3 className="font-bold text-slate-800">Áreas curriculares</h3><p className="mt-2 text-sm leading-6 text-slate-600">{nivel.cursos?.map((curso) => curso.nombre).join(', ') || 'Información no disponible.'}</p></div>
            </article>
          ))}
        </div>
      ) : <p className="text-sm text-slate-500">No hay niveles educativos publicados.</p>}
    </section>
  )
}

export function Comunicados() {
  const { loading, data, error } = usePublicData('/publico/comunicados')
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:py-16">
      <PageHeading eyebrow="Actualidad" title="Comunicados">Noticias y avisos del colegio para nuestra comunidad educativa.</PageHeading>
      {loading ? <Loading /> : error ? <LoadError error={error} /> : data?.length ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{data.map((comunicado) => <ComunicadoCard key={comunicado.id} comunicado={comunicado} />)}</div>
      ) : <p className="text-sm text-slate-500">No hay comunicados publicados.</p>}
    </section>
  )
}

export function ComunicadoDetalle() {
  const { id } = useParams()
  const { loading, data, error } = usePublicData(`/publico/comunicados/${encodeURIComponent(id)}`)
  return (
    <section className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
      <Link to="/comunicados" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-brand hover:text-navy-800"><ArrowLeft size={16} /> Volver a comunicados</Link>
      {loading ? <Loading /> : error ? <LoadError error={error} /> : (
        <article className={cardClass}>
          <p className="mb-3 text-sm font-semibold text-slate-500">Publicado el <Fecha value={data.fecha} /></p>
          <h1 className="text-3xl font-extrabold leading-tight text-navy-900">{data.titulo}</h1>
          <p className="mt-6 whitespace-pre-line text-base leading-8 text-slate-700">{data.contenido}</p>
        </article>
      )}
    </section>
  )
}

function FieldError({ errors, name }) {
  const message = errors?.[name]?.[0]
  return message ? <p id={`${name}-error`} className="mt-1 text-xs font-medium text-red-700">{message}</p> : null
}

function FormAlert({ error, success }) {
  if (success) return <p role="status" className="mb-5 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"><CheckCircle2 size={18} className="mt-0.5 shrink-0" />{success}</p>
  if (!error) return null
  const fields = Object.values(error.errors || {}).flat()
  return <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
    <p>{fields.length ? 'Revisa los campos indicados y vuelve a intentarlo.' : error.message}</p>
    {fields.length > 0 && <ul className="mt-2 list-inside list-disc">{fields.map((message, index) => <li key={`${index}-${message}`}>{message}</li>)}</ul>}
  </div>
}

function FormField({ label, name, errors, required, children }) {
  const invalid = !!errors?.[name]?.length
  return <div>
    <label htmlFor={name} className={labelClass}>{label}{required && <span aria-hidden="true"> *</span>}</label>
    {cloneElement(children, {
      'aria-invalid': invalid || undefined,
      'aria-describedby': invalid ? `${name}-error` : undefined,
    })}
    <FieldError errors={errors} name={name} />
  </div>
}

export function Admision() {
  const niveles = usePublicData('/publico/niveles')
  const [form, setForm] = useState({
    apoderado_nombre: '', apoderado_dni: '', telefono: '', email: '',
    alumno_nombre: '', alumno_fecha_nacimiento: '', nivel_id: '', grado_interes: '', acepta: false,
  })
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState('')
  const [enviando, setEnviando] = useState(false)
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const selectedLevel = niveles.data?.find((nivel) => String(nivel.id) === String(form.nivel_id))

  const enviar = async (event) => {
    event.preventDefault()
    setError(null); setSuccess(''); setEnviando(true)
    try {
      const response = await api.post('/publico/admision', { ...form, acepta: form.acepta ? 1 : 0 })
      setSuccess(response.mensaje)
      setForm({ apoderado_nombre: '', apoderado_dni: '', telefono: '', email: '', alumno_nombre: '', alumno_fecha_nacimiento: '', nivel_id: '', grado_interes: '', acepta: false })
    } catch (requestError) { setError(requestError) } finally { setEnviando(false) }
  }

  return (
    <section className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
      <PageHeading eyebrow="Únete a nuestra comunidad" title="Solicitud de admisión">Complete el formulario y la secretaría del colegio se comunicará con usted para continuar el proceso.</PageHeading>
      <div className={cardClass}>
        <FormAlert error={error} success={success} />
        {niveles.error && <div className="mb-5"><LoadError error={niveles.error} /></div>}
        <form onSubmit={enviar} noValidate>
          <fieldset disabled={enviando} className="space-y-7">
            <legend className="mb-4 text-lg font-bold text-navy-900">Datos del apoderado</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Nombres y apellidos" name="apoderado_nombre" errors={error?.errors} required><input id="apoderado_nombre" className={inputClass} autoComplete="name" maxLength="120" required value={form.apoderado_nombre} onChange={(e) => set('apoderado_nombre', e.target.value)} /></FormField>
              <FormField label="DNI" name="apoderado_dni" errors={error?.errors} required><input id="apoderado_dni" className={inputClass} inputMode="numeric" autoComplete="off" maxLength="8" pattern="[0-9]{8}" required value={form.apoderado_dni} onChange={(e) => set('apoderado_dni', e.target.value)} /></FormField>
              <FormField label="Teléfono" name="telefono" errors={error?.errors} required><input id="telefono" className={inputClass} type="tel" autoComplete="tel" maxLength="15" required value={form.telefono} onChange={(e) => set('telefono', e.target.value)} /></FormField>
              <FormField label="Correo" name="email" errors={error?.errors}><input id="email" className={inputClass} type="email" autoComplete="email" maxLength="150" value={form.email} onChange={(e) => set('email', e.target.value)} /></FormField>
            </div>
            <div>
              <h2 className="mb-4 text-lg font-bold text-navy-900">Datos del postulante</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Nombres y apellidos" name="alumno_nombre" errors={error?.errors} required><input id="alumno_nombre" className={inputClass} maxLength="120" required value={form.alumno_nombre} onChange={(e) => set('alumno_nombre', e.target.value)} /></FormField>
                <FormField label="Fecha de nacimiento" name="alumno_fecha_nacimiento" errors={error?.errors} required><input id="alumno_fecha_nacimiento" className={inputClass} type="date" max={new Date().toISOString().slice(0, 10)} required value={form.alumno_fecha_nacimiento} onChange={(e) => set('alumno_fecha_nacimiento', e.target.value)} /></FormField>
                <FormField label="Nivel" name="nivel_id" errors={error?.errors} required>
                  <select id="nivel_id" className={inputClass} required disabled={!niveles.data?.length} value={form.nivel_id} onChange={(e) => { set('nivel_id', e.target.value); set('grado_interes', '') }}>
                    <option value="">{niveles.loading ? 'Cargando niveles…' : 'Seleccione un nivel'}</option>
                    {niveles.data?.map((nivel) => <option key={nivel.id} value={nivel.id}>{nivel.nombre}</option>)}
                  </select>
                </FormField>
                <FormField label="Grado de interés" name="grado_interes" errors={error?.errors} required>
                  <select id="grado_interes" className={inputClass} required disabled={!selectedLevel?.grados?.length} value={form.grado_interes} onChange={(e) => set('grado_interes', e.target.value)}>
                    <option value="">Seleccione un grado</option>
                    {selectedLevel?.grados?.map((grado) => <option key={grado.id} value={grado.nombre}>{grado.nombre}</option>)}
                  </select>
                </FormField>
              </div>
            </div>
            <div>
              <label className="flex items-start gap-3 text-sm leading-6 text-slate-600">
                <input type="checkbox" className="mt-1 size-4 rounded border-slate-300 text-brand" required checked={form.acepta} aria-invalid={!!error?.errors?.acepta} aria-describedby={error?.errors?.acepta ? 'acepta-error' : undefined} onChange={(e) => set('acepta', e.target.checked)} />
                <span>Autorizo el tratamiento de mis datos personales para fines del proceso de admisión, conforme a la Ley N.º 29733.<span aria-hidden="true"> *</span></span>
              </label>
              <FieldError errors={error?.errors} name="acepta" />
            </div>
            <button type="submit" disabled={enviando || niveles.loading || !!niveles.error} className="inline-flex items-center gap-2 rounded-lg bg-activo px-5 py-3 text-sm font-bold text-white hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60">
              <Send size={16} />{enviando ? 'Enviando…' : 'Enviar solicitud'}
            </button>
          </fieldset>
        </form>
      </div>
    </section>
  )
}

export function Contacto() {
  const { colegio } = useOutletContext()
  const [form, setForm] = useState({ nombre: '', email: '', telefono: '', asunto: '', mensaje: '' })
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState('')
  const [enviando, setEnviando] = useState(false)
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const enviar = async (event) => {
    event.preventDefault()
    setError(null); setSuccess(''); setEnviando(true)
    try {
      const response = await api.post('/publico/contacto', form)
      setSuccess(response.mensaje)
      setForm({ nombre: '', email: '', telefono: '', asunto: '', mensaje: '' })
    } catch (requestError) { setError(requestError) } finally { setEnviando(false) }
  }

  return (
    <section className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
      <PageHeading eyebrow="Estamos para ayudarte" title="Contacto"> {[colegio?.direccion, colegio?.distrito].filter(Boolean).join(', ') || 'Dirección no disponible'} · Tel. {colegio?.telefono || 'no disponible'} · {colegio?.email || 'correo no disponible'}</PageHeading>
      <div className={cardClass}>
        <FormAlert error={error} success={success} />
        <form onSubmit={enviar} noValidate>
          <fieldset disabled={enviando} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-3">
              <FormField label="Nombre" name="nombre" errors={error?.errors} required><input id="nombre" className={inputClass} autoComplete="name" maxLength="120" required value={form.nombre} onChange={(e) => set('nombre', e.target.value)} /></FormField>
              <FormField label="Correo" name="email" errors={error?.errors} required><input id="email" className={inputClass} type="email" autoComplete="email" maxLength="150" required value={form.email} onChange={(e) => set('email', e.target.value)} /></FormField>
              <FormField label="Teléfono" name="telefono" errors={error?.errors}><input id="telefono" className={inputClass} type="tel" autoComplete="tel" maxLength="15" value={form.telefono} onChange={(e) => set('telefono', e.target.value)} /></FormField>
            </div>
            <FormField label="Asunto" name="asunto" errors={error?.errors} required><input id="asunto" className={inputClass} maxLength="150" required value={form.asunto} onChange={(e) => set('asunto', e.target.value)} /></FormField>
            <FormField label="Mensaje" name="mensaje" errors={error?.errors} required><textarea id="mensaje" className={`${inputClass} min-h-36 resize-y`} minLength="10" maxLength="3000" required value={form.mensaje} onChange={(e) => set('mensaje', e.target.value)} /></FormField>
            <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-activo px-5 py-3 text-sm font-bold text-white hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60">
              <Send size={16} />{enviando ? 'Enviando…' : 'Enviar mensaje'}
            </button>
          </fieldset>
        </form>
      </div>
    </section>
  )
}
