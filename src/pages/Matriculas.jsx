import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Badge, campo, ListaPagina } from '../components/ui.jsx'

export default function Matriculas() {
  const { puede } = useAuth()
  const confirmar = async (m, recargar) => {
    try { const r = await api.post(`/matriculas/${m.id}/confirmar`); alert(r.mensaje); recargar() } catch (e) { alert(e.message) }
  }

  return (
    <ListaPagina titulo="Matrículas" ruta="/matriculas"
      acciones={puede('matriculas.gestionar') && <Link to="/sistema/matriculas/nueva" className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"><Plus size={16} /> Nueva matrícula</Link>}
      filtros={({ extra, set }) => (
        <select className={campo} value={extra.estado || ''} onChange={(e) => set({ estado: e.target.value })}>
          <option value="">Todos los estados</option>
          <option value="pre_matricula">Prematrícula</option>
          <option value="confirmada">Confirmada</option>
          <option value="retirada">Retirada</option>
          <option value="anulada">Anulada</option>
        </select>
      )}
      columnas={(recargar) => [
        { titulo: 'Código', render: (m) => m.codigo },
        { titulo: 'Estudiante', render: (m) => <span className="font-semibold">{m.alumno.nombre}</span> },
        { titulo: 'Sección', render: (m) => m.seccion.nombre },
        { titulo: 'Fecha', render: (m) => m.fecha },
        { titulo: 'Estado', render: (m) => <Badge estado={m.estado} /> },
        { titulo: '', render: (m) => m.estado === 'pre_matricula' && puede('matriculas.gestionar') && (
          <button onClick={() => confirmar(m, recargar)} className="rounded-lg bg-brand px-3 py-1 text-xs font-bold text-white hover:bg-blue-700">Confirmar</button>
        ) },
      ]}
    />
  )
}
