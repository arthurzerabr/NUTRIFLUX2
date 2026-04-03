// Axios-free fetch wrapper — funciona sem instalar nada extra
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

async function request(method, path, body) {
  const token = localStorage.getItem('accessToken')
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  // Token expirado — tenta renovar
  if (res.status === 401) {
    const refreshToken = localStorage.getItem('refreshToken')
    if (refreshToken) {
      const r = await fetch(`${BASE}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      })
      if (r.ok) {
        const { accessToken, refreshToken: newRefresh } = await r.json()
        localStorage.setItem('accessToken', accessToken)
        localStorage.setItem('refreshToken', newRefresh)
        // Retenta a requisição original
        headers['Authorization'] = `Bearer ${accessToken}`
        const retry = await fetch(`${BASE}/api${path}`, {
          method, headers, body: body ? JSON.stringify(body) : undefined,
        })
        const data = await retry.json()
        if (!retry.ok) throw { status: retry.status, ...data }
        return { data }
      }
    }
    localStorage.clear()
    window.location.href = '/login'
    return
  }

  const data = await res.json()
  if (!res.ok) throw { status: res.status, ...data }
  return { data }
}

const api = {
  get:    (path)        => request('GET',    path),
  post:   (path, body)  => request('POST',   path, body),
  put:    (path, body)  => request('PUT',    path, body),
  patch:  (path, body)  => request('PATCH',  path, body),
  delete: (path)        => request('DELETE', path),
}

export default api
