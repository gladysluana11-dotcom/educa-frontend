import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api, getToken, setToken, setUnauthorizedHandler } from '../lib/api.js'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [cargando, setCargando] = useState(!!getToken())

  const salir = useCallback(() => { setToken(null); setUser(null) }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null))
    if (!getToken()) return
    api.get('/me').then((r) => setUser(r.data)).catch(salir).finally(() => setCargando(false))
  }, [salir])

  const login = async (email, password) => {
    const r = await api.post('/login', { email, password, dispositivo: 'web-react' })
    setToken(r.data.token)
    setUser(r.data.usuario)
  }
  const logout = async () => { try { await api.post('/logout') } catch { /* token ya inválido */ } salir() }
  const puede = (...claves) => !claves.length || claves.some((c) => user?.permisos?.includes(c))

  return <Ctx.Provider value={{ user, cargando, login, logout, puede }}>{children}</Ctx.Provider>
}
