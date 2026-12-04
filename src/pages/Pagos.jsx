import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { api, soles } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Badge, ErrorMsg, campo, ListaPagina } from '../components/ui.jsx'
import { BtnPrimario, BtnSec, Campo, Modal } from '../components/forms.jsx'

function AnularPago({ pago, onClose, onHecho }) {
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState(null)
  const enviar = async (e) => {
    e.preventDefault()
    try { await api.post(`/pagos/${pago.id}/anular`, { motivo }); onHecho() } catch (err) { setError(err) }
  }
  return (
    <Modal titulo={`Anular recibo ${pago.numero_recibo}`} onClose={onClose}>
      <form onSubmit={enviar} className="space-y-4">
        <p className="text-sm text-muted">Se revertirán los montos aplicados a las cuotas ({soles(pago.monto_total)}). El recibo queda registrado como anulado.</p>
        <Campo etiqueta="Motivo (mínimo 5 caracteres)"><input required minLength={5} maxLength={255} className={`${campo} w-full`} value={motivo} onChange={(e) => setMotivo(e.target.value)} /></Campo>
        <ErrorMsg error={error} />
        <div className="flex gap-3"><BtnPrimario className="bg-bad hover:bg-red-700">Anular pago</BtnPrimario><BtnSec onClick={onClose}>Cancelar</BtnSec></div>
      </form>
    </Modal>
  )
}

export default function Pagos() {
  const { puede } = useAuth()
  const [anular, setAnular] = useState(null)
  const [version, setVersion] = useState(0)

  return (
    <>
      <ListaPagina key={version} titulo="Pagos y comprobantes" ruta="/pagos"
        acciones={puede('pagos.registrar') && (
          <Link to="/sistema/pagos/nuevo" className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"><Plus size={16} /> Registrar pago</Link>)}
        filtros={({ extra, set }) => (
          <>
            <select className={campo} value={extra.estado || ''} onChange={(e) => set({ estado: e.target.value })}>
              <option value="">Todos</option><option value="registrado">Registrados</option><option value="anulado">Anulados</option>
            </select>
            <input type="date" aria-label="Desde" className={campo} value={extra.desde || ''} onChange={(e) => set({ desde: e.target.value })} />
            <input type="date" aria-label="Hasta" className={campo} value={extra.hasta || ''} onChange={(e) => set({ hasta: e.target.value })} />
          </>
        )}
        columnas={() => [
          { titulo: 'Recibo', render: (p) => p.numero_recibo },
          { titulo: 'Fecha', render: (p) => p.fecha },
          { titulo: 'Estudiante', render: (p) => <span className="font-semibold">{p.alumno.nombre}</span> },
          { titulo: 'Medio', render: (p) => <span className="capitalize">{p.medio}</span> },
          { titulo: 'Monto', derecha: true, render: (p) => soles(p.monto_total) },
          { titulo: 'Estado', render: (p) => <Badge estado={p.estado} /> },
          { titulo: '', render: (p) => (
            <div className="flex items-center gap-3">
              <Link to={`/sistema/pagos/${p.id}`} className="text-xs font-semibold text-brand hover:underline">Ver detalle</Link>
              {p.estado === 'registrado' && puede('pagos.anular') && <button onClick={() => setAnular(p)} className="text-xs font-semibold text-bad hover:underline">Anular</button>}
            </div>
          ) },
        ]}
      />
      {anular && <AnularPago pago={anular} onClose={() => setAnular(null)} onHecho={() => { setAnular(null); setVersion((v) => v + 1) }} />}
    </>
  )
}
