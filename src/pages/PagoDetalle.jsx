import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Badge, Card, Cargando, ErrorMsg, useApi } from '../components/ui.jsx'
import { soles } from '../lib/api.js'

function Info({ label, children }) {
  return <div><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</dt><dd className="mt-1 text-sm font-medium">{children || '—'}</dd></div>
}

export default function PagoDetalle() {
  const { id } = useParams()
  const { data: pago, error, cargando } = useApi(`/pagos/${id}`)

  if (cargando) return <Cargando />

  const pdf = pago?.comprobante_url && /\.pdf(?:$|\?)/i.test(pago.comprobante_url)

  return (
    <div className="space-y-4">
      <Link to="/sistema/pagos" className="inline-flex items-center gap-2 text-sm font-semibold text-brand"><ArrowLeft size={16} /> Pagos</Link>
      <ErrorMsg error={error} />
      {pago && (
        <>
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-sm text-muted">Detalle del pago</p><h1 className="mt-1 text-2xl font-bold">{pago.numero_recibo}</h1></div>
              <Badge estado={pago.estado} />
            </div>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Info label="Estudiante">{pago.alumno.nombre}</Info>
              <Info label="Fecha">{pago.fecha}</Info>
              <Info label="Medio"><span className="capitalize">{pago.medio}</span></Info>
              <Info label="Número de operación">{pago.numero_operacion}</Info>
              <Info label="Monto">{soles(pago.monto_total)}</Info>
              <Info label="Registrado por">{pago.registrado_por}</Info>
              {pago.observacion && <Info label="Observación">{pago.observacion}</Info>}
            </dl>
          </Card>
          <Card>
            <h2 className="mb-3 text-lg font-bold">Aplicación del pago</h2>
            {pago.detalles?.length ? <ul className="divide-y divide-slate-100">{pago.detalles.map((detalle, index) => (
              <li key={`${detalle.cuota}-${index}`} className="flex justify-between gap-4 py-2 text-sm"><span>{detalle.cuota || 'Cuota'}</span><strong>{soles(detalle.monto_aplicado)}</strong></li>
            ))}</ul> : <p className="text-sm text-muted">No hay cuotas asociadas.</p>}
          </Card>
          <Card>
            <h2 className="mb-3 text-lg font-bold">Comprobante</h2>
            {pago.comprobante_url ? (
              <div className="space-y-3">
                {pdf
                  ? <a href={pago.comprobante_url} target="_blank" rel="noreferrer" className="font-semibold text-brand underline">Abrir comprobante PDF</a>
                  : <a href={pago.comprobante_url} target="_blank" rel="noreferrer"><img src={pago.comprobante_url} alt={`Comprobante del recibo ${pago.numero_recibo}`} className="max-h-96 rounded-lg border border-slate-200 object-contain" /></a>}
              </div>
            ) : <p className="text-sm text-muted">No se adjuntó comprobante.</p>}
          </Card>
        </>
      )}
    </div>
  )
}
