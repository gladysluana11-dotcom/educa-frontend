import { useState } from 'react'
import { soles } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Card, Cargando, ErrorMsg, Tabla, useApi } from '../components/ui.jsx'

function Deudas() {
  const { data, error, cargando } = useApi('/deudas')
  if (cargando) return <Cargando />
  return (
    <>
      <ErrorMsg error={error} />
      <Tabla vacio="No hay alumnos con deuda vencida." filas={data?.deudores || []} columnas={[
        { titulo: 'Estudiante', render: (d) => <span className="font-semibold">{d.alumno.nombre}</span> },
        { titulo: 'Sección', render: (d) => d.seccion },
        { titulo: 'Apoderado', render: (d) => d.apoderado ? `${d.apoderado} · ${d.telefono ?? ''}` : '—' },
        { titulo: 'Cuotas', derecha: true, render: (d) => d.cuotas },
        { titulo: 'Deuda', derecha: true, render: (d) => <span className="font-bold text-bad">{soles(d.total)}</span> },
      ]} />
    </>
  )
}

function Tarifas() {
  const { data, error, cargando } = useApi('/pensiones/tarifas')
  if (cargando) return <Cargando />
  return (
    <>
      <ErrorMsg error={error} />
      <Tabla filas={data || []} columnas={[
        { titulo: 'Nivel', render: (t) => t.nivel },
        { titulo: 'Concepto', render: (t) => t.concepto },
        { titulo: 'Monto', derecha: true, render: (t) => soles(t.monto) },
        { titulo: 'Cuotas', derecha: true, render: (t) => t.numero_cuotas },
        { titulo: 'Vence el día', derecha: true, render: (t) => t.dia_vencimiento },
      ]} />
    </>
  )
}

export default function Pensiones() {
  const { puede } = useAuth()
  const tabs = [puede('deudas.ver') && 'Deudas', puede('pensiones.gestionar') && 'Tarifas'].filter(Boolean)
  const [tab, setTab] = useState(tabs[0])

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Pensiones</h1>
      <div role="tablist" className="flex gap-1">
        {tabs.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === t ? 'bg-brand text-white' : 'bg-white text-muted ring-1 ring-slate-200 hover:bg-slate-50'}`}>{t}</button>
        ))}
      </div>
      <Card>{tab === 'Deudas' ? <Deudas /> : <Tarifas />}</Card>
    </div>
  )
}
