import { Link } from 'react-router-dom'
import { Badge, ListaPagina } from '../components/ui.jsx'

export default function Estudiantes() {
  return (
    <ListaPagina titulo="Estudiantes" ruta="/alumnos" columnas={() => [
      { titulo: 'Código', render: (a) => a.codigo },
      { titulo: 'DNI', render: (a) => a.dni },
      { titulo: 'Estudiante', render: (a) => <span className="font-semibold">{a.nombre}</span> },
      { titulo: 'Estado', render: (a) => <Badge estado={a.estado} /> },
      { titulo: '', render: (a) => <Link to={`/sistema/estudiantes/${a.id}/cuenta`} className="text-xs font-semibold text-brand hover:underline">Estado de cuenta</Link> },
    ]} />
  )
}
