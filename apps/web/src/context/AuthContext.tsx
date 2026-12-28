import { createContext, useContext, useState, type ReactNode } from 'react'
import { api, getToken, setToken } from '../lib/api'

export type User = { id: string; name: string; email: string; role: 'PATIENT' | 'CLINIC_STAFF' }
type Credentials = { email: string; password: string }
type AuthValue = { token: string | null; user: User | null; login: (data: Credentials) => Promise<void>; register: (data: Credentials & { name: string; role?: User['role'] }) => Promise<void>; logout: () => void }
const AuthContext = createContext<AuthValue | null>(null)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setCurrentToken] = useState(getToken)
  const [user, setUser] = useState<User | null>(() => { try { return JSON.parse(localStorage.getItem('slotcare-user') || 'null') } catch { return null } })
  async function authenticate(path: string, data: object) {
    const result = await api<{ accessToken: string; user: User }>(path, { method: 'POST', body: JSON.stringify(data) })
    setToken(result.accessToken); setCurrentToken(result.accessToken); setUser(result.user); localStorage.setItem('slotcare-user', JSON.stringify(result.user))
  }
  return <AuthContext.Provider value={{ token, user, login: data => authenticate('/auth/login', data), register: data => authenticate('/auth/register', data), logout: () => { setToken(null); setCurrentToken(null); setUser(null); localStorage.removeItem('slotcare-user') } }}>{children}</AuthContext.Provider>
}
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('useAuth must be used within AuthProvider'); return value }
