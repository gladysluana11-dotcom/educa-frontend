import { useState } from 'react'
import { Download } from 'lucide-react'
import { api } from '../lib/api.js'
import { campo, Card, Cargando, ErrorMsg, Tabla, useApi } from '../components/ui.jsx'

export default function Reportes() {
  const { data: lista } = useApi('/reportes')
  const [tipo, setTipo] = useState('matriculados')
  const [f, setF] = useState({ desde: '', hasta: '' })
  const { data, error, cargando } = useApi(`/reportes/${tipo}`, f)

  const exportar = () => api.download(`/reportes/${tipo}`, { ...f, exportar: 'csv' }, `reporte_${tipo}.csv`).catch((e) => alert(e.message))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Reportes</h1>
        <button onClick={exportar} className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"><Download size={16} /> Exportar CSV</button>
      </div>
      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          <select className={campo} value={tipo} onChange={(e) => setTipo(e.target.value)} aria-label="Tipo de reporte">
            {(lista || []).map((r) => <option key={r.tipo} value={r.tipo}>{r.titulo}</option>)}
          </select>
          <input type="date" aria-label="Desde" className={campo} value={f.desde} onChange={(e) => setF({ ...f, desde: e.target.value })} />
          <input type="date" aria-label="Hasta" className={campo} value={f.hasta} onChange={(e) => setF({ ...f, hasta: e.target.value })} />
        </div>
        <ErrorMsg error={error} />
        {cargando && !data ? <Cargando /> : data && (
          <>
            <div className="mb-3 flex flex-wrap gap-2">
              {Object.entries(data.totales).map(([k, v]) => (
                <span key={k} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand">{k}: {v}</span>
              ))}
            </div>
            <Tabla filas={data.filas.map((fila, i) => ({ id: i, fila }))}
              columnas={data.columnas.map((c, i) => ({ titulo: c, render: (x) => x.fila[i] }))} />
          </>
        )}
      </Card>
    </div>
  )
}
