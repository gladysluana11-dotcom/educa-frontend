import { useState } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { api } from '../lib/api.js'
import { Badge, Card, Cargando, ErrorMsg, Paginacion, Tabla, campo, useApi, useDebouncedValue } from '../components/ui.jsx'
import { BtnPrimario, BtnSec, Campo, Modal } from '../components/forms.jsx'

const usuarioNuevo = () => ({
  name: '', email: '', rol_id: '', estado: 'activo', password: '', password_confirmation: '', desbloquear: false,
})

function UsuarioModal({ usuario, roles, onClose, onSaved }) {
  const [form, setForm] = useState(usuario ? {
    ...usuarioNuevo(),
    ...usuario,
  } : usuarioNuevo())
  const [error, setError] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const errorCampo = (key) => error?.errors?.[key]?.[0]
  const cambiar = (e) => setForm((actual) => ({ ...actual, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const guardar = async (e) => {
    e.preventDefault()
    if (usuario?.estado === 'activo' && form.estado === 'inactivo' && !window.confirm(`¿Desactivar la cuenta de ${usuario.name}?`)) return
    setGuardando(true)
    setError(null)
    try {
      const body = {
        name: form.name,
        email: form.email,
        rol_id: Number(form.rol_id),
        estado: form.estado,
        password: form.password,
        password_confirmation: form.password_confirmation,
        desbloquear: form.desbloquear,
      }
      if (usuario) await api.put(`/usuarios/${usuario.id}`, body)
      else await api.post('/usuarios', body)
      onSaved(usuario ? 'Usuario actualizado.' : 'Usuario registrado.')
    } catch (err) {
      setError(err)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Modal titulo={usuario ? 'Editar usuario' : 'Nuevo usuario'} onClose={onClose}>
      <form onSubmit={guardar} className="space-y-3">
        <Campo etiqueta="Nombre completo" requerido error={errorCampo('name')}>
          <input required maxLength={150} name="name" className={`${campo} w-full`} value={form.name} onChange={cambiar} />
        </Campo>
        <Campo etiqueta="Correo electrónico (usuario)" requerido error={errorCampo('email')}>
          <input required type="email" maxLength={150} name="email" className={`${campo} w-full`} value={form.email} onChange={cambiar} />
        </Campo>
        <div className="grid grid-cols-2 gap-3">
          <Campo etiqueta="Rol" requerido error={errorCampo('rol_id')}>
            <select required name="rol_id" className={`${campo} w-full`} value={form.rol_id} onChange={cambiar}>
              <option value="">Seleccionar</option>
              {roles.map((rol) => <option key={rol.id} value={rol.id}>{rol.nombre}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Estado" error={errorCampo('estado')}>
            <select name="estado" className={`${campo} w-full`} value={form.estado} onChange={cambiar}>
              <option value="activo">Activo</option><option value="inactivo">Inactivo</option>
            </select>
          </Campo>
        </div>
        <Campo etiqueta={`Contraseña${usuario ? ' (dejar en blanco para no cambiar)' : ''}`} requerido={!usuario} error={errorCampo('password')}>
          <input required={!usuario} type="password" autoComplete="new-password" name="password" className={`${campo} w-full`} value={form.password} onChange={cambiar} />
        </Campo>
        <Campo etiqueta="Confirmar contraseña" requerido={!usuario || Boolean(form.password)} error={errorCampo('password_confirmation')}>
          <input required={!usuario || Boolean(form.password)} type="password" autoComplete="new-password" name="password_confirmation" className={`${campo} w-full`} value={form.password_confirmation} onChange={cambiar} />
        </Campo>
        {usuario?.bloqueado && (
          <div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" name="desbloquear" checked={form.desbloquear} onChange={cambiar} />
              Desbloquear cuenta (bloqueada hasta {usuario.bloqueado_hasta ? new Date(usuario.bloqueado_hasta).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false }) : ''})
            </label>
            {errorCampo('desbloquear') && <p role="alert" className="mt-1 text-xs text-[#c62828]">{errorCampo('desbloquear')}</p>}
          </div>
        )}
        <p className="text-xs text-muted">Las cuentas de docentes y apoderados se crean desde los módulos Docentes y Alumnos.</p>
        <ErrorMsg error={error} />
        <div className="flex gap-2">
          <BtnPrimario disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</BtnPrimario>
          <BtnSec onClick={onClose}>Cancelar</BtnSec>
        </div>
      </form>
    </Modal>
  )
}

function UsuariosListado({ onSaved }) {
  const [q, setQ] = useState('')
  const qDebounced = useDebouncedValue(q)
  const [rolId, setRolId] = useState('')
  const [pagina, setPagina] = useState(1)
  const [usuario, setUsuario] = useState(undefined)
  const { data: rolesData, error: rolesError } = useApi('/roles')
  const { data, meta, error, cargando } = useApi('/usuarios', { q: qDebounced, rol_id: rolId, page: pagina })
  const roles = rolesData?.roles || []

  const columnas = [
    { titulo: 'Nombre', render: (u) => <span className="font-semibold">{u.name}</span> },
    { titulo: 'Correo', render: (u) => u.email },
    { titulo: 'Rol', render: (u) => u.rol },
    { titulo: 'Estado', render: (u) => <span className="inline-flex items-center gap-2"><Badge estado={u.estado} />{u.bloqueado && <Badge estado="bloqueado" tono="bad" />}</span> },
    { titulo: 'Último acceso', render: (u) => u.ultimo_acceso || '—' },
    { titulo: '', render: (u) => <button onClick={() => setUsuario(u)} className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"><Pencil size={14} /> Editar</button> },
  ]

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Usuarios</h1>
        <button onClick={() => setUsuario(null)} className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"><Plus size={16} /> Nuevo usuario</button>
      </div>
      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          <label><span className="sr-only">Buscar usuario por nombre o correo</span><input className={`${campo} w-64`} placeholder="Nombre o correo" value={q} onChange={(e) => { setQ(e.target.value); setPagina(1) }} /></label>
          {(q !== qDebounced || (cargando && qDebounced)) && <span role="status" className="self-center text-xs text-muted">Buscando…</span>}
          <label><span className="sr-only">Filtrar por rol</span><select className={campo} value={rolId} onChange={(e) => { setRolId(e.target.value); setPagina(1) }}><option value="">Todos los roles</option>{roles.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}</select></label>
        </div>
        <ErrorMsg error={rolesError || error} />
        {cargando && !data ? <Cargando /> : <Tabla columnas={columnas} filas={data || []} vacio="No se encontraron usuarios." />}
        <Paginacion meta={meta} onPagina={setPagina} />
      </Card>
      {usuario !== undefined && <UsuarioModal usuario={usuario} roles={roles} onClose={() => setUsuario(undefined)} onSaved={onSaved} />}
    </>
  )
}

export function Usuarios() {
  const [version, setVersion] = useState(0)
  const [mensaje, setMensaje] = useState('')
  return (
    <div className="space-y-4">
      {mensaje && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">{mensaje}</p>}
      <UsuariosListado key={version} onSaved={(texto) => { setMensaje(texto); setVersion((v) => v + 1) }} />
    </div>
  )
}

export function RolesPermisos() {
  const { data, error, cargando } = useApi('/roles')
  const roles = data?.roles || []
  const permisos = data?.permisos || []
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Roles y permisos</h1>
      <Card>
        <p className="mb-4 text-sm text-muted">Matriz de lectura de los permisos asignados a cada rol.</p>
        <ErrorMsg error={error} />
        {cargando && !data ? <Cargando /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-slate-200 text-muted"><th className="px-3 py-2.5">Permiso</th>{roles.map((rol) => <th key={rol.id} className="px-3 py-2.5 text-center">{rol.nombre}</th>)}</tr></thead>
              <tbody>{permisos.map((permiso) => (
                <tr key={permiso.clave} className="border-b border-slate-100 last:border-0">
                  <td className="px-3 py-2.5"><span className="font-semibold">{permiso.clave}</span><span className="block text-xs text-muted">{permiso.modulo} · {permiso.descripcion}</span></td>
                  {roles.map((rol) => {
                    const permitido = rol.permisos.includes(permiso.clave)
                    return <td key={rol.id} className="px-3 py-2.5 text-center" aria-label={`${rol.nombre}: ${permitido ? 'permitido' : 'no permitido'}`}>{permitido ? <span className="font-bold text-green-700" aria-hidden="true">✓</span> : <span className="text-slate-300" aria-hidden="true">—</span>}</td>
                  })}
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

export function Auditoria() {
  const [filtros, setFiltros] = useState({ modulo: '', desde: '', hasta: '' })
  const [pagina, setPagina] = useState(1)
  const { data: modulos, error: modulosError } = useApi('/auditoria/modulos')
  const { data, meta, error, cargando } = useApi('/auditoria', { ...filtros, page: pagina })
  const cambiar = (evento) => {
    setFiltros((actual) => ({ ...actual, [evento.target.name]: evento.target.value }))
    setPagina(1)
  }
  const columnas = [
    { titulo: 'Fecha y hora', render: (r) => r.fecha ? new Date(r.fecha).toLocaleString('es-PE') : '—' },
    { titulo: 'Usuario', render: (r) => r.usuario },
    { titulo: 'Módulo', render: (r) => r.modulo },
    { titulo: 'Acción', render: (r) => r.accion },
    { titulo: 'Entidad', render: (r) => `${r.entidad || ''}${r.entidad_id ? ` #${r.entidad_id}` : ''}` },
    { titulo: 'Detalle', render: (r) => r.detalle || '—' },
    { titulo: 'IP', render: (r) => <span className="text-muted">{r.ip || '—'}</span> },
  ]
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Auditoría</h1>
      <Card>
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <label className="text-sm font-semibold">Módulo<select name="modulo" className={`${campo} mt-1 block`} value={filtros.modulo} onChange={cambiar}><option value="">Todos</option>{(modulos || []).map((m) => <option key={m} value={m}>{m}</option>)}</select></label>
          <label className="text-sm font-semibold">Desde<input type="date" name="desde" className={`${campo} mt-1 block`} value={filtros.desde} onChange={cambiar} /></label>
          <label className="text-sm font-semibold">Hasta<input type="date" name="hasta" className={`${campo} mt-1 block`} value={filtros.hasta} onChange={cambiar} /></label>
        </div>
        <ErrorMsg error={error || modulosError} />
        {cargando && !data ? <Cargando /> : <Tabla columnas={columnas} filas={data || []} vacio="No hay registros para estos filtros." />}
        <Paginacion meta={meta} onPagina={setPagina} />
      </Card>
    </div>
  )
}
