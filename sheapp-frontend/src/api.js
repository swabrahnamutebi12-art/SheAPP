const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

const read = k => { try { return localStorage.getItem(k) } catch { return null } }
const write = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k) } catch { /* storage unavailable */ } }

export const tokens = {
  access: () => read('access'),
  refresh: () => read('refresh'),
  save: (a, r) => { write('access', a); if (r) write('refresh', r) },
  clear: () => { write('access', null); write('refresh', null) },
}

function message(d) {
  if (!d) return 'Something went wrong. Please try again.'
  if (d.detail) return d.detail
  return Object.values(d).flat().join(' ')
}

async function raw(path, opts = {}, token) {
  const headers = { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }
  let res
  try {
    res = await fetch(BASE + path, { ...opts, headers })
  } catch {
    const e = new Error(navigator.onLine
      ? 'Cannot reach the server. Please try again in a moment.'
      : 'You are offline. Connect to the internet and try again.')
    e.offline = true
    throw e
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  return { res, data }
}

export async function api(path, { method = 'GET', body } = {}) {
  const opts = { method, body: body ? JSON.stringify(body) : undefined }
  let { res, data } = await raw(path, opts, tokens.access())
  if (res.status === 401 && tokens.refresh()) {
    const r = await raw('/token/refresh/', { method: 'POST', body: JSON.stringify({ refresh: tokens.refresh() }) })
    if (r.res.ok) {
      tokens.save(r.data.access)
      ;({ res, data } = await raw(path, opts, tokens.access()))
    } else if (r.res.status === 401) {
      tokens.clear()
    } else {
      const e = new Error('The server had a problem. Please try again.')
      e.status = 503
      throw e
    }
  }
  if (!res.ok) {
    const e = new Error(message(data))
    e.status = res.status
    throw e
  }
  return data
}

export async function register(name, email, password) {
  const { res, data } = await raw('/register/', {
    method: 'POST',
    body: JSON.stringify({ name, email: email.trim().toLowerCase(), password }),
  })
  if (!res.ok) throw new Error(message(data))
}

export async function login(email, password) {
  const { res, data } = await raw('/login/', {
    method: 'POST',
    body: JSON.stringify({ username: email.trim().toLowerCase(), password }),
  })
  if (!res.ok) throw new Error(message(data))
  tokens.save(data.access, data.refresh)
}