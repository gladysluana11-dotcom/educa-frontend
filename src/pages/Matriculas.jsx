import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Plus, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { Badge, Card, Cargando, ErrorMsg, Paginacion, Tabla, campo, useApi, useDebouncedValue } from '../components/ui.jsx'

export default function Matriculas() {
  const { puede } = useAuth()
  const [q, setQ] = useState('')
  const qDebounced = useDebouncedValue(q)
  const [filtros, setFiltros] = useState({ estado: '', anio_escolar_id: '', seccion_id: '' })
  const [pagina, setPagina] = useState(1)
  const { data: catalogos } = useApi('/catalogos', { anio_escolar_id: filtros.anio_escolar_id })
  const { data, meta, error, cargando } = useApi('/matriculas', { q: qDebounced, ...filtros, page: pagina })
  const setFiltro = (key) => (event) => {
    setFiltros((current) => ({ ...current, [key]: event.target.value, ...(key === 'anio_escolar_id' ? { seccion_id: '' } : {}) }))
    setPagina(1)
  }
  const columns = [
    { titulo: 'Código', render: (m) => m.codigo },
    { titulo: 'Estudiante', render: (m) => <span className="font-semibold">{m.alumno.nombre}</span> },
    { titulo: 'Sección', render: (m) => m.seccion.nombre },
    { titulo: 'Fecha', render: (m) => m.fecha },
    { titulo: 'Estado', render: (m) => <Badge estado={m.estado} /> },
    { titulo: '', render: (m) => <Link to={`/sistema/matriculas/${m.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">Detalle <ArrowUpRight size={14} /></Link> },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Matrículas</h1>
        {puede('matriculas.gestionar') && <Link to="/sistema/matriculas/nueva" className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"><Plus size={16} /> Nueva matrícula</Link>}
      </div>
      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          <label className="relative">
            <span className="sr-only">Buscar por apellidos o DNI</span><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className={`${campo} w-64 pl-9`} placeholder="Buscar por apellidos o DNI" value={q} onChange={(event) => { setQ(event.target.value); setPagina(1) }} />
          </label>
          {(q !== qDebounced || (cargando && qDebounced)) && <span role="status" className="self-center text-xs text-muted">Buscando…</span>}
          <label><span className="sr-only">Filtrar por estado</span><select className={campo} value={filtros.estado} onChange={setFiltro('estado')}><option value="">Todos los estados</option><option value="pre_matricula">Prematrícula</option><option value="confirmada">Confirmada</option><option value="retirada">Retirada</option><option value="anulada">Anulada</option></select></label>
          <label><span className="sr-only">Filtrar por año escolar</span><select className={campo} value={filtros.anio_escolar_id} onChange={setFiltro('anio_escolar_id')}><option value="">Año activo</option>{catalogos?.anios?.map((year) => <option key={year.id} value={year.id}>{year.anio} · {year.estado}</option>)}</select></label>
          <label><span className="sr-only">Filtrar por sección</span><select className={campo} value={filtros.seccion_id} onChange={setFiltro('seccion_id')}><option value="">Todas las secciones</option>{catalogos?.secciones?.map((section) => <option key={section.id} value={section.id}>{section.nombre}</option>)}</select></label>
        </div>
        <ErrorMsg error={error} />
        {cargando && !data ? <Cargando /> : <Tabla columnas={columns} filas={data || []} vacio="No se encontraron matrículas." />}
        <Paginacion meta={meta} onPagina={setPagina} />
      </Card>
    </div>
  )
}
