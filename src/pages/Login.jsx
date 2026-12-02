import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { School } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { campo, ErrorMsg } from '../components/ui.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [f, setF] = useState({ email: '', password: '' })
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true); setError(null)
    try { await login(f.email, f.password); navigate('/sistema', { replace: true }) } catch (err) { setError(err); setEnviando(false) }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-sidebar p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-brand"><School /></span>
          <p className="text-xl font-extrabold tracking-wide">SGE</p>
        </div>
        <div>
          <h1 className="max-w-md text-4xl font-extrabold leading-tight">Matrículas, pensiones y pagos en un solo lugar.</h1>
          <p className="mt-4 max-w-md text-blue-200/80">Gestión escolar para colegios que quieren saber cuánto cobraron y a quién les falta pagar.</p>
        </div>
        <p className="text-sm text-blue-200/60">Sistema de gestión escolar</p>
      </div>

      <div className="grid place-items-center p-6">
        <form onSubmit={enviar} className="w-full max-w-sm space-y-4">
          <Link to="/" className="text-sm font-semibold text-brand hover:text-navy-800">← Volver a la página del colegio</Link>
          <h2 className="text-2xl font-bold">Iniciar sesión</h2>
          <label className="block text-sm font-semibold">Correo
            <input type="email" required autoComplete="username" className={`${campo} mt-1 w-full`} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          </label>
          <label className="block text-sm font-semibold">Contraseña
            <input type="password" required autoComplete="current-password" className={`${campo} mt-1 w-full`} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          </label>
          <ErrorMsg error={error} />
          <button disabled={enviando} className="w-full rounded-lg bg-brand py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60">
            {enviando ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  )
}
