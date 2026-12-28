import type { ReactNode } from 'react'
export function ApiState({ state, error, children }: { state: 'loading' | 'empty' | 'error' | 'ready'; error?: string; children?: ReactNode }) {
  if (state === 'loading') return <p className="api-state">Loading…</p>
  if (state === 'empty') return <p className="api-state">Nothing to show yet.</p>
  if (state === 'error') return <p className="api-state error">{error || 'Something went wrong.'}</p>
  return <>{children}</>
}
