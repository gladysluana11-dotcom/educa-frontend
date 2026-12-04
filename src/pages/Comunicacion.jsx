import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../lib/api.js'
import { Card, Cargando, ErrorMsg, Paginacion, Tabla, campo, useApi } from '../components/ui.jsx'
import { BtnPrimario, BtnSec, Campo, Modal } from '../components/forms.jsx'

const comunicadoVacio = () => ({ titulo: '', contenido: '', dirigido_a: 'todos', publicado: true })

function ComunicadoModal({ item, onClose, onSaved }) {
  const [form, setForm] = useState(item ? { ...item } : comunicadoVacio())
  const [error, setError] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const errorCampo = (key) => error?.errors?.[key]?.[0]
  const cambiar = (e) => setForm((actual) => ({ ...actual, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    setGuardando(true)
    try {
      if (item) await api.put(`/comunicados/${item.id}`, form)
      else await api.post('/comunicados', form)
      onSaved(item ? 'Comunicado actualizado.' : 'Comunicado guardado.')
    } catch (err) {
      setError(err)
    } finally {
      setGuardando(false)
    }
  }
  return (
    <Modal titulo={item ? 'Editar comunicado' : 'Nuevo comunicado'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Campo etiqueta="Título" requerido error={errorCampo('titulo')}><input required maxLength={150} name="titulo" placeholder="Título del comunicado" className={`${campo} w-full`} value={form.titulo} onChange={cambiar} /></Campo>
        <Campo etiqueta="Contenido" requerido error={errorCampo('contenido')}><textarea required maxLength={10000} name="contenido" rows={8} placeholder="Contenido del comunicado" className={`${campo} w-full`} value={form.contenido} onChange={cambiar} /></Campo>
        <Campo etiqueta="Dirigido a" error={errorCampo('dirigido_a')}>
          <select name="dirigido_a" className={`${campo} w-full`} value={form.dirigido_a} onChange={cambiar}>
            <option value="todos">Todos (web, app y sistema)</option><option value="publico">Público (página web)</option>
            <option value="apoderados">Apoderados (app)</option><option value="docentes">Docentes (app y sistema)</option>
          </select>
        </Campo>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="publicado" checked={Boolean(form.publicado)} onChange={cambiar} /> Publicar</label>
        <ErrorMsg error={error} />
        <div className="flex gap-2"><BtnPrimario disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</BtnPrimario><BtnSec onClick={onClose}>Cancelar</BtnSec></div>
      </form>
    </Modal>
  )
}

function ComunicadosLista({ onChanged }) {
  const [pagina, setPagina] = useState(1)
  const [editando, setEditando] = useState(undefined)
  const [errorEliminar, setErrorEliminar] = useState(null)
  const { data, meta, error, cargando } = useApi('/comunicados/gestion', { page: pagina })
  const columnas = [
    { titulo: 'Título', render: (c) => <span className="font-semibold">{c.titulo}</span> },
    { titulo: 'Dirigido a', render: (c) => c.dirigido_a },
    { titulo: 'Estado', render: (c) => <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.publicado ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>{c.publicado ? 'publicado' : 'borrador'}</span> },
    { titulo: 'Publicado', render: (c) => c.fecha_publicacion || '—' },
    { titulo: 'Autor', render: (c) => c.autor || '—' },
    { titulo: '', render: (c) => <div className="flex gap-3"><button onClick={() => setEditando(c)} aria-label={`Editar ${c.titulo}`} className="text-brand"><Pencil size={16} /></button><button onClick={() => eliminar(c)} aria-label={`Eliminar ${c.titulo}`} className="text-bad"><Trash2 size={16} /></button></div> },
  ]
  const eliminar = async (comunicado) => {
    if (!window.confirm(`¿Eliminar el comunicado «${comunicado.titulo}»?`)) return
    setErrorEliminar(null)
    try {
      await api.del(`/comunicados/${comunicado.id}`)
      onChanged('Comunicado eliminado.')
    } catch (err) {
      setErrorEliminar(err)
    }
  }
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-xl font-bold">Comunicados</h1><button onClick={() => setEditando(null)} className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white"><Plus size={16} /> Nuevo comunicado</button></div>
      <Card><ErrorMsg error={error || errorEliminar} />{cargando && !data ? <Cargando /> : <Tabla columnas={columnas} filas={data || []} vacio="No hay comunicados." />}<Paginacion meta={meta} onPagina={setPagina} /></Card>
      {editando !== undefined && <ComunicadoModal item={editando} onClose={() => setEditando(undefined)} onSaved={onChanged} />}
    </>
  )
}

export function ComunicadosGestion() {
  const [version, setVersion] = useState(0)
  const [mensaje, setMensaje] = useState('')
  return <div className="space-y-4">{mensaje && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">{mensaje}</p>}<ComunicadosLista key={version} onChanged={(texto) => { setMensaje(texto); setVersion((actual) => actual + 1) }} /></div>
}

export function MensajesContacto() {
  const [pagina, setPagina] = useState(1)
  const [version, setVersion] = useState(0)
  const [mensaje, setMensaje] = useState('')
  const [errorGuardar, setErrorGuardar] = useState(null)
  const { data, meta, error, cargando } = useApi('/web/mensajes', { page: pagina, version })
  const marcarLeido = async (item) => {
    setErrorGuardar(null)
    try {
      await api.post(`/web/mensajes/${item.id}/leido`)
      setMensaje('Mensaje marcado como leído.')
      setVersion((actual) => actual + 1)
    } catch (err) {
      setErrorGuardar(err)
    }
  }
  const columnas = [
    { titulo: 'Fecha', render: (m) => m.fecha ? new Date(m.fecha).toLocaleString('es-PE') : '—' },
    { titulo: 'Remitente', render: (m) => <>{m.nombre}<span className="block text-xs text-muted">{m.email} {m.telefono}</span></> },
    { titulo: 'Asunto', render: (m) => m.asunto },
    { titulo: 'Mensaje', render: (m) => <span className={m.leido ? '' : 'font-semibold'}>{m.mensaje}</span> },
    { titulo: '', render: (m) => !m.leido && <button onClick={() => marcarLeido(m)} className="text-xs font-semibold text-brand hover:underline">Marcar leído</button> },
  ]
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Mensajes de contacto</h1>
      {mensaje && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">{mensaje}</p>}
      <Card><ErrorMsg error={error || errorGuardar} />{cargando && !data ? <Cargando /> : <Tabla columnas={columnas} filas={data || []} vacio="No hay mensajes." />}<Paginacion meta={meta} onPagina={setPagina} /></Card>
    </div>
  )
}

export function Admisiones() {
  const [estado, setEstado] = useState('')
  const [pagina, setPagina] = useState(1)
  const [version, setVersion] = useState(0)
  const [guardando, setGuardando] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [errorGuardar, setErrorGuardar] = useState(null)
  const { data, meta, error, cargando } = useApi('/web/admisiones', { estado, page: pagina, version })
  const actualizar = async (solicitud, nuevoEstado) => {
    setGuardando(solicitud.id)
    setErrorGuardar(null)
    setMensaje('')
    try {
      await api.put(`/web/admisiones/${solicitud.id}`, { estado: nuevoEstado })
      setMensaje('Solicitud actualizada.')
      setVersion((actual) => actual + 1)
    } catch (err) {
      setErrorGuardar(err)
    } finally {
      setGuardando(null)
    }
  }
  const columnas = [
    { titulo: 'Fecha', render: (s) => s.fecha ? new Date(s.fecha).toLocaleDateString('es-PE') : '—' },
    { titulo: 'Postulante', render: (s) => <>{s.alumno}<span className="block text-xs text-muted">Nac. {s.fecha_nacimiento || '—'}</span></> },
    { titulo: 'Nivel / grado', render: (s) => `${s.nivel || '—'} · ${s.grado_interes}` },
    { titulo: 'Apoderado', render: (s) => <>{s.apoderado}<span className="block text-xs text-muted">DNI {s.apoderado_dni}</span></> },
    { titulo: 'Contacto', render: (s) => <>{s.telefono}<span className="block text-xs text-muted">{s.email}</span></> },
    { titulo: 'Estado', render: (s) => <select aria-label={`Estado de solicitud ${s.id}`} className={campo} value={s.estado} disabled={guardando === s.id} onChange={(e) => actualizar(s, e.target.value)}>{['nueva', 'contactada', 'aceptada', 'rechazada'].map((value) => <option key={value} value={value}>{value}</option>)}</select> },
  ]
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Solicitudes de admisión</h1>
      {mensaje && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">{mensaje}</p>}
      <Card>
        <label className="text-sm font-semibold">Estado<select className={`${campo} mt-1 block`} value={estado} onChange={(e) => { setEstado(e.target.value); setPagina(1) }}><option value="">Todos</option>{['nueva', 'contactada', 'aceptada', 'rechazada'].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
        <div className="mt-4"><ErrorMsg error={error || errorGuardar} />{cargando && !data ? <Cargando /> : <Tabla columnas={columnas} filas={data || []} vacio="No hay solicitudes." />}<Paginacion meta={meta} onPagina={setPagina} /></div>
      </Card>
    </div>
  )
}
