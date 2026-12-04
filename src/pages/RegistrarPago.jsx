import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Badge, Card, ErrorMsg, campo, useApi } from '../components/ui.jsx'
import { AlumnoPicker, BtnPrimario, BtnSec, Campo } from '../components/forms.jsx'
import { api, soles } from '../lib/api.js'
import CloudinaryUpload from '../components/CloudinaryUpload.jsx'

export default function RegistrarPago() {
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const { data: cat } = useApi('/catalogos')
  const [alumnoId, setAlumnoId] = useState(sp.get('alumno_id') || sp.get('alumno'))
  const [cuenta, setCuenta] = useState(null)
  const [montos, setMontos] = useState({})
  const [f, setF] = useState({ fecha: new Date().toISOString().slice(0, 10), medio: 'efectivo', numero_operacion: '', observacion: '', comprobante_url: '' })
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [comprobanteRequerido, setComprobanteRequerido] = useState(false)

  useEffect(() => {
    if (!alumnoId) return
    api.get(`/alumnos/${alumnoId}/estado-cuenta`).then((r) => { setCuenta(r.data); setMontos({}) }).catch(setError)
  }, [alumnoId])

  const cuotas = (cuenta?.matriculas || []).flatMap((m) => m.cuotas.map((c) => ({ ...c, anio: m.anio })))
    .filter((c) => c.saldo > 0 && !['pagada', 'anulada'].includes(c.estado))
  const total = Object.values(montos).reduce((s, v) => s + (parseFloat(v) || 0), 0)
  const errorCampo = (key) => error?.errors?.[key]?.[0]

  const enviar = async (e) => {
    e.preventDefault(); setEnviando(true); setError(null)
    if (['yape', 'transferencia', 'deposito'].includes(f.medio) && !f.comprobante_url) {
      setComprobanteRequerido(true)
      setEnviando(false)
      return
    }
    setComprobanteRequerido(false)
    const aplicaciones = Object.fromEntries(Object.entries(montos).filter(([, v]) => parseFloat(v) > 0))
    try { const r = await api.post('/pagos', { ...f, alumno_id: Number(alumnoId), aplicaciones }); alert(r.mensaje); nav('/sistema/pagos') }
    catch (err) { setError(err); setEnviando(false) }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-bold">Registrar pago</h1>
      <Card>
        <form onSubmit={enviar} className="space-y-5">
          <Campo etiqueta="Estudiante" requerido error={errorCampo('alumno_id')}>
            {cuenta ? (
              <div className="flex items-center justify-between rounded-lg bg-blue-50 px-3 py-2 text-sm">
                <span className="font-semibold">{cuenta.alumno.nombre} · {cuenta.alumno.dni}</span>
                <button type="button" className="text-brand" onClick={() => { setCuenta(null); setAlumnoId(null) }}>Cambiar</button>
              </div>
            ) : alumnoId ? <p className="text-sm text-muted">Cargando…</p> : <AlumnoPicker onSelect={(a) => setAlumnoId(a.id)} />}
          </Campo>

          {cuenta && (
            <>
              <div>
                <p className="mb-2 text-sm font-semibold">Cuotas con saldo</p>
                {cuotas.length === 0 ? <p className="rounded-lg bg-green-50 px-3 py-3 text-sm text-green-700">Este estudiante no tiene cuotas pendientes.</p> : (
                  <div className="overflow-x-auto"><table className="w-full text-sm">
                    <thead><tr className="text-left text-muted"><th className="py-2">Cuota</th><th>Vence</th><th>Estado</th><th className="text-right">Saldo</th><th className="text-right">Monto a pagar</th></tr></thead>
                    <tbody>{cuotas.map((c) => (
                      <tr key={c.id} className="border-t border-slate-100">
                        <td className="py-2 font-semibold">{c.descripcion}</td><td>{c.fecha_vencimiento}</td><td><Badge estado={c.estado} /></td>
                        <td className="text-right tabular-nums">{soles(c.saldo)}</td>
                        <td className="py-1.5">
                          <div className="flex items-center justify-end gap-2">
                          <input type="number" min="0" max={c.saldo} step="0.01" aria-label={`Monto para ${c.descripcion}`} className={`${campo} w-28 text-right`}
                            value={montos[c.id] ?? ''} onChange={(e) => setMontos({ ...montos, [c.id]: e.target.value })} />
                          <button type="button" className="text-xs text-brand" onClick={() => setMontos({ ...montos, [c.id]: c.saldo })}>Todo</button>
                          </div>
                          {(errorCampo(`aplicaciones.${c.id}`) || errorCampo('aplicaciones')) && <p className="mt-1 text-right text-xs text-[#c62828]">{errorCampo(`aplicaciones.${c.id}`) || errorCampo('aplicaciones')}</p>}
                        </td>
                      </tr>))}
                    </tbody></table></div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Campo etiqueta="Fecha" requerido error={errorCampo('fecha')}><input required type="date" max={new Date().toISOString().slice(0, 10)} className={`${campo} w-full`} value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} /></Campo>
                <Campo etiqueta="Medio de pago" requerido error={errorCampo('medio')}>
                  <select required className={`${campo} w-full`} value={f.medio} onChange={(e) => { setF({ ...f, medio: e.target.value }); setComprobanteRequerido(false) }}>
                    {(cat?.medios_pago || ['efectivo']).map((m) => <option key={m} value={m}>{m[0].toUpperCase() + m.slice(1)}</option>)}
                  </select>
                </Campo>
                {f.medio !== 'efectivo' && (
                  <Campo etiqueta="N.º de operación (obligatorio si no es efectivo)" requerido error={errorCampo('numero_operacion')}><input required maxLength={50} placeholder="Número de operación" className={`${campo} w-full`} value={f.numero_operacion} onChange={(e) => setF({ ...f, numero_operacion: e.target.value })} /></Campo>
                )}
                <Campo etiqueta="Observación" error={errorCampo('observacion')}><input maxLength={255} className={`${campo} w-full`} value={f.observacion} onChange={(e) => setF({ ...f, observacion: e.target.value })} /></Campo>
              </div>
              <CloudinaryUpload
                label="Comprobante de pago"
                required={['yape', 'transferencia', 'deposito'].includes(f.medio)}
                value={f.comprobante_url}
                onChange={(comprobante_url) => { setF((current) => ({ ...current, comprobante_url })); setComprobanteRequerido(false); setError(null) }}
                error={errorCampo('comprobante_url') || (comprobanteRequerido ? 'El comprobante es obligatorio para Yape, transferencia o depósito.' : '')}
              />

              <div className="flex items-center justify-between rounded-xl bg-hero px-4 py-3">
                <span className="text-sm font-semibold">Total a cobrar</span>
                <span className="text-xl font-extrabold tabular-nums">{soles(total)}</span>
              </div>
              <p className="text-xs text-muted">RN-09: el monto aplicado no puede superar el saldo de cada cuota. RN-12: el número de recibo es correlativo y único.</p>
            </>
          )}
          <ErrorMsg error={error} />
          <div className="flex gap-3">
            <BtnPrimario disabled={!cuenta || total <= 0 || enviando}>{enviando ? 'Registrando…' : 'Registrar pago'}</BtnPrimario>
            <BtnSec onClick={() => nav('/sistema/pagos')}>Cancelar</BtnSec>
          </div>
        </form>
      </Card>
    </div>
  )
}
