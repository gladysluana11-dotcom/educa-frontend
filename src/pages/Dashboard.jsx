import { Link } from 'react-router-dom'
import { Plus, ArrowRight, CalendarDays, Users, Wallet, AlertTriangle, CalendarCheck } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, Cargando, ErrorMsg, useApi } from '../components/ui.jsx'
import { soles } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'

function Kpi({ titulo, valor, detalle, icono: Icono, color }) {
  return (
    <Card className="flex items-center gap-4">
      <span className={`grid size-12 shrink-0 place-items-center rounded-full ${color}`}><Icono size={22} /></span>
      <div className="min-w-0">
        <p className="text-sm text-muted">{titulo}</p>
        <p className="truncate text-2xl font-extrabold tabular-nums">{valor}</p>
        <p className="truncate text-xs text-muted">{detalle}</p>
      </div>
    </Card>
  )
}

const saludo = () => { const h = new Date().getHours(); return h < 12 ? 'Buen día' : h < 19 ? 'Buenas tardes' : 'Buenas noches' }

export default function Dashboard() {
  const { user, puede } = useAuth()
  const { data: d, error, cargando } = useApi('/dashboard')
  if (cargando) return <Cargando />
  if (error) return <ErrorMsg error={error} />

  const p = d.pensiones
  const dona = [
    { n: 'Pagado', v: p.pagado, c: '#16a34a' },
    { n: 'Por vencer', v: p.por_vencer, c: '#f59e0b' },
    { n: 'Vencido', v: p.vencido, c: '#dc2626' },
  ]
  const total = dona.reduce((s, x) => s + x.v, 0)

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-hero p-7">
        <div>
          <p className="text-xs font-bold text-brand">AÑO ESCOLAR {d.anio_escolar ?? ''}</p>
          <h1 className="mt-2 text-3xl font-extrabold">¡{saludo()}, {user.nombre.split(' ')[0]}!</h1>
          <p className="mt-1 text-sm text-slate-600">Todo lo que necesitas para mantener tu colegio al día.</p>
          {puede('pagos.registrar') && (
            <Link to="/sistema/pagos/nuevo" className="mt-5 inline-flex items-center gap-3 rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700">
              <Plus size={16} /> Registrar pago <ArrowRight size={16} />
            </Link>)}
        </div>
        <p className="flex items-center gap-2 rounded-lg bg-white/80 px-3 py-2 text-xs font-semibold"><CalendarDays size={16} />{new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi titulo="Matriculados" valor={d.matriculados} detalle={`${d.prematriculas} prematrículas`} icono={Users} color="bg-blue-100 text-brand" />
        <Kpi titulo="Ingresos del mes" valor={soles(d.ingresos_mes)} detalle={`Hoy ${soles(d.ingresos_hoy)}`} icono={Wallet} color="bg-green-100 text-ok" />
        <Kpi titulo="Deuda vencida" valor={soles(d.deuda_vencida)} detalle={`${d.alumnos_con_deuda} alumnos con deuda`} icono={AlertTriangle} color="bg-red-100 text-bad" />
        <Kpi titulo="Asistencia de hoy" valor={d.asistencia_hoy_pct == null ? '—' : `${d.asistencia_hoy_pct} %`} detalle={`${d.docentes_marcaron_hoy}/${d.docentes_activos} docentes marcaron`} icono={CalendarCheck} color="bg-amber-100 text-warn" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="mb-4 font-bold">Ingresos mensuales</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <AreaChart data={d.ingresos_mensuales} margin={{ left: -10, right: 8 }}>
                <defs>
                  <linearGradient id="ing" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} /><stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="mes" tickFormatter={(m) => m.slice(0, 3)} tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip formatter={(v) => soles(v)} />
                <Area type="monotone" dataKey="total" name="Ingresos" stroke="#2563eb" strokeWidth={2.5} fill="url(#ing)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-2 font-bold">Control de pensiones</h2>
          <div className="relative h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={dona} dataKey="v" nameKey="n" innerRadius={68} outerRadius={92} paddingAngle={total ? 2 : 0} stroke="none">
                  {dona.map((x) => <Cell key={x.n} fill={total ? x.c : '#e2e8f0'} />)}
                </Pie>
                <Tooltip formatter={(v) => soles(v)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div><p className="text-xs text-muted">Total del año</p><p className="font-extrabold tabular-nums">{soles(total)}</p></div>
            </div>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {dona.map((x) => (
              <li key={x.n} className="flex items-center justify-between">
                <span className="flex items-center gap-2"><i className="size-2.5 rounded-full" style={{ background: x.c }} />{x.n}</span>
                <span className="font-semibold tabular-nums">{soles(x.v)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
