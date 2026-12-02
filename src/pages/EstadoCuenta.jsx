import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge, Card, Cargando, ErrorMsg, Tabla, campo, useApi } from '../components/ui.jsx'
import { BtnPrimario, BtnSec, Campo, Modal } from '../components/forms.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api, soles } from '../lib/api.js'

function Descuento({ cuota, onClose, onHecho }) {
  const [f, setF] = useState({ monto: '', motivo: '' })
  const [error, setError] = useState(null)
  const enviar = async (e) => {
    e.preventDefault()
    try { await api.post(`/cuotas/${cuota.id}/descuento`, f); onHecho() } catch (err) { setError(err) }
  }
  return (
    <Modal titulo={`Descuento · ${cuota.descripcion}`} onClose={onClose}>
      <form onSubmit={enviar} className="space-y-4">
        <p className="text-sm text-muted">Saldo actual: <b>{soles(cuota.saldo)}</b></p>
        <Campo etiqueta="Monto del descuento"><input required type="number" min="0.01" max={cuota.saldo} step="0.01" className={`${campo} w-full`} value={f.monto} onChange={(e) => setF({ ...f, monto: e.target.value })} /></Campo>
        <Campo etiqueta="Motivo (mínimo 5 caracteres)"><input required minLength={5} maxLength={200} className={`${campo} w-full`} value={f.motivo} onChange={(e) => setF({ ...f, motivo: e.target.value })} /></Campo>
        <ErrorMsg error={error} />
        <div className="flex gap-3"><BtnPrimario>Aplicar descuento</BtnPrimario><BtnSec onClick={onClose}>Cancelar</BtnSec></div>
      </form>
    </Modal>
  )
}

export default function EstadoCuenta() {
  const { id } = useParams()
  const { puede } = useAuth()
  const { data, error, cargando, recargar } = useApi(`/alumnos/${id}/estado-cuenta`)
  const [cuota, setCuota] = useState(null)
  if (cargando && !data) return <Cargando />
  if (error) return <ErrorMsg error={error} />

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-xl font-bold">Estado de cuenta</h1><p className="text-sm text-muted">{data.alumno.nombre} · DNI {data.alumno.dni}</p></div>
        {puede('pagos.registrar') && <Link to={`/sistema/pagos/nuevo?alumno=${id}`} className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">Registrar pago</Link>}
      </div>

      {data.matriculas.map((m) => (
        <Card key={m.codigo}>
          <h2 className="mb-3 font-bold">{m.anio} · {m.seccion} <Badge estado={m.estado} /></h2>
          <Tabla filas={m.cuotas} columnas={[
            { titulo: 'Cuota', render: (c) => c.descripcion },
            { titulo: 'Vence', render: (c) => c.fecha_vencimiento },
            { titulo: 'Monto', derecha: true, render: (c) => soles(c.monto) },
            { titulo: 'Descuento', derecha: true, render: (c) => soles(c.descuento) },
            { titulo: 'Pagado', derecha: true, render: (c) => soles(c.monto_pagado) },
            { titulo: 'Saldo', derecha: true, render: (c) => <b>{soles(c.saldo)}</b> },
            { titulo: 'Estado', render: (c) => <Badge estado={c.estado} /> },
            { titulo: '', render: (c) => puede('pensiones.gestionar') && c.saldo > 0 && !['pagada', 'anulada'].includes(c.estado) && (
              <button onClick={() => setCuota(c)} className="text-xs font-semibold text-brand hover:underline">Descuento</button>) },
          ]} />
        </Card>
      ))}
      {!data.matriculas.length && <Card><p className="text-sm text-muted">Este estudiante aún no tiene matrículas confirmadas.</p></Card>}
      {cuota && <Descuento cuota={cuota} onClose={() => setCuota(null)} onHecho={() => { setCuota(null); recargar() }} />}
    </div>
  )
}
