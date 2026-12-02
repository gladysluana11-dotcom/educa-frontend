import { useState } from 'react'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Card, ErrorMsg, campo, useApi } from '../components/ui.jsx'
import { BtnPrimario, Campo } from '../components/forms.jsx'

export default function Perfil() {
  const { user } = useAuth()
  const { data: cuenta } = useApi('/me')
  const [form, setForm] = useState({ password_actual: '', password: '', password_confirmation: '' })
  const [error, setError] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)
  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    setMensaje('')
    setGuardando(true)
    try {
      const resultado = await api.put('/perfil/password', form)
      setMensaje(resultado.mensaje)
      setForm({ password_actual: '', password: '', password_confirmation: '' })
    } catch (err) {
      setError(err)
    } finally {
      setGuardando(false)
    }
  }
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Mi perfil</h1>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-lg font-bold">Datos de la cuenta</h2>
          <dl className="space-y-2 text-sm">
            <div><dt className="inline font-semibold">Nombre: </dt><dd className="inline">{user.nombre}</dd></div>
            <div><dt className="inline font-semibold">Correo: </dt><dd className="inline">{user.email}</dd></div>
            <div><dt className="inline font-semibold">Rol: </dt><dd className="inline">{user.rol}</dd></div>
            <div><dt className="inline font-semibold">Último acceso: </dt><dd className="inline">{cuenta?.ultimo_acceso || '—'}</dd></div>
          </dl>
        </Card>
        <Card>
          <h2 className="mb-3 text-lg font-bold">Cambiar contraseña</h2>
          <form onSubmit={submit} className="space-y-3">
            <Campo etiqueta="Contraseña actual"><input required type="password" autoComplete="current-password" name="password_actual" className={`${campo} w-full`} value={form.password_actual} onChange={cambiar} /></Campo>
            <Campo etiqueta="Nueva contraseña (mín. 8 caracteres, letras y números)"><input required minLength={8} type="password" autoComplete="new-password" name="password" className={`${campo} w-full`} value={form.password} onChange={cambiar} /></Campo>
            <Campo etiqueta="Confirmar nueva contraseña"><input required type="password" autoComplete="new-password" name="password_confirmation" className={`${campo} w-full`} value={form.password_confirmation} onChange={cambiar} /></Campo>
            <ErrorMsg error={error} />
            {mensaje && <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">{mensaje}</p>}
            <BtnPrimario disabled={guardando}>{guardando ? 'Actualizando…' : 'Actualizar contraseña'}</BtnPrimario>
          </form>
        </Card>
      </div>
    </div>
  )
}
