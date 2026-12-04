import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { Badge, Card, Cargando, ErrorMsg, Paginacion, Tabla, campo, useApi, useDebouncedValue } from '../components/ui.jsx'

export default function Estudiantes() {
  const { puede } = useAuth()
  const [q, setQ] = useState('')
  const qDebounced = useDebouncedValue(q)
  const [estado, setEstado] = useState('')
  const [seccionId, setSeccionId] = useState('')
  const [pagina, setPagina] = useState(1)
  const params = { q: qDebounced, estado, seccion_id: seccionId, page: pagina }
  const { data, meta, error, cargando } = useApi('/alumnos', params)
  const { data: catalogos } = useApi('/catalogos')

  const columnas = [
    { titulo: 'Código', render: (a) => a.codigo },
    { titulo: 'DNI', render: (a) => a.dni },
    { titulo: 'Alumno', render: (a) => <Link to={`/sistema/estudiantes/${a.id}`} className="font-semibold text-brand hover:underline">{a.nombre}</Link> },
    { titulo: 'Sección actual', render: (a) => a.seccion || '—' },
    { titulo: 'Matrícula', render: (a) => a.matricula_estado ? <Badge estado={a.matricula_estado} /> : '—' },
    { titulo: 'Estado', render: (a) => <Badge estado={a.estado} /> },
    { titulo: '', render: (a) => <Link to={`/sistema/estudiantes/${a.id}`} className="text-xs font-semibold text-brand hover:underline">Ver ficha</Link> },
  ]

  const cambiar = (setter) => (event) => {
    setter(event.target.value)
    setPagina(1)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Alumnos</h1>
        {puede('alumnos.gestionar') && (
          <Link to="/sistema/estudiantes/nuevo" className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">
            <Plus size={16} /> Nuevo alumno
          </Link>
        )}
      </div>
      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          <label className="relative">
            <span className="sr-only">Buscar alumnos</span>
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className={`${campo} w-64 pl-9`} placeholder="Apellidos, nombres, DNI o código" value={q} onChange={cambiar(setQ)} />
          </label>
          {(q !== qDebounced || (cargando && qDebounced)) && <span role="status" className="self-center text-xs text-muted">Buscando…</span>}
          <label>
            <span className="sr-only">Filtrar por estado del alumno</span>
            <select className={campo} value={estado} onChange={cambiar(setEstado)}>
              <option value="">Todos los estados</option>
              {['activo', 'retirado', 'egresado', 'inactivo'].map((value) => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Filtrar por sección</span>
            <select className={campo} value={seccionId} onChange={cambiar(setSeccionId)}>
              <option value="">Todas las secciones</option>
              {catalogos?.secciones?.map((section) => <option key={section.id} value={section.id}>{section.nombre}</option>)}
            </select>
          </label>
        </div>
        <ErrorMsg error={error} />
        {cargando && !data ? <Cargando /> : <Tabla columnas={columnas} filas={data || []} vacio="No se encontraron alumnos." />}
        <Paginacion meta={meta} onPagina={setPagina} />
      </Card>
    </div>
  )
}
