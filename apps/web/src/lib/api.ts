const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const TOKEN_KEY = 'slotcare-token'
export function getToken() { return localStorage.getItem(TOKEN_KEY) }
export function setToken(token: string | null) { token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY) }
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  if (options.body) headers.set('Content-Type', 'application/json')
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  let response: Response
  try { response = await fetch(`${API_URL}${path}`, { ...options, headers }) }
  catch { throw new Error('SlotCare could not reach the API. Check that the API is running and its CORS_ORIGIN includes this web address.') }
  const payload = await response.json().catch(() => null)
  if (!response.ok) { const message = payload?.message; throw new Error(Array.isArray(message) ? message.join(', ') : message || `Request failed (${response.status})`) }
  return payload as T
}
