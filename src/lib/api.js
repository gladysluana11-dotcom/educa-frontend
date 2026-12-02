// Cliente de la API v1 (Laravel Sanctum, Bearer Token).
// El token vive en memoria y se respalda en sessionStorage (se borra al cerrar la pestaña).
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1').replace(/\/$/, '')
const KEY = 'sge_token'

let token = null
try { token = sessionStorage.getItem(KEY) } catch { /* sin storage */ }
let onUnauthorized = () => {}

export const setToken = (t) => {
  token = t
  try { t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY) } catch { /* sin storage */ }
}
export const getToken = () => token
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn }

export class ApiError extends Error {
  constructor(message, status, errors) { super(message); this.status = status; this.errors = errors }
}

async function request(path, { method = 'GET', params, body, raw } = {}) {
  const url = new URL(BASE + path)
  Object.entries(params || {}).forEach(([k, v]) => v !== '' && v != null && url.searchParams.set(k, v))

  const res = await fetch(url, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  if (raw && res.ok) return res
  const json = await res.json().catch(() => ({}))
  if (res.status === 401 && token) { setToken(null); onUnauthorized() }
  if (!res.ok) {
    const first = json.errors && Object.values(json.errors)[0]?.[0]
    throw new ApiError(first || json.message || json.mensaje || 'No se pudo completar la solicitud.', res.status, json.errors)
  }
  return json
}

export const api = {
  get: (p, params) => request(p, { params }),
  post: (p, body) => request(p, { method: 'POST', body: body ?? {} }),
  put: (p, body) => request(p, { method: 'PUT', body: body ?? {} }),
  del: (p) => request(p, { method: 'DELETE' }),
  download: async (p, params, nombre) => {
    const res = await request(p, { params, raw: true })
    const url = URL.createObjectURL(await res.blob())
    const a = Object.assign(document.createElement('a'), { href: url, download: nombre })
    a.click(); URL.revokeObjectURL(url)
  },
}

export const soles = (n) => 'S/ ' + Number(n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
