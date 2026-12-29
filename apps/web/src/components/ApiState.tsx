import type { ReactNode } from 'react'
type State = 'loading' | 'empty' | 'error' | 'ready'
export function ApiState({ state, error, onRetry, children }: { state: State; error?: string; onRetry?: () => void; children?: ReactNode }) {
  if (state === 'loading') return <p className="api-state" role="status">Loading…</p>
  if (state === 'empty') return <p className="api-state">Nothing to show yet.</p>
  if (state === 'error') return <div className="api-state error" role="alert"><p>{error || 'Something went wrong.'}</p>{onRetry && <button className="subtle" onClick={onRetry}>Try again</button>}</div>
  return <>{children}</>
}
