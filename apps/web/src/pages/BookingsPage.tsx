import { useCallback, useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { ApiState } from '../components/ApiState'
type Booking = { _id: string; status: string; notes?: string; slotSnapshot: { clinicName: string; serviceType: string; startsAt: string } }
export function BookingsPage() {
  const { user } = useAuth(), [staffView, setStaffView] = useState(false), [items, setItems] = useState<Booking[]>([]), [state, setState] = useState<'loading' | 'empty' | 'error' | 'ready'>('loading'), [error, setError] = useState('')
  const load = useCallback(async () => { setState('loading'); try { const result = await api<Booking[]>(staffView && user?.role === 'CLINIC_STAFF' ? '/appointments' : '/appointments/mine'); setItems(result); setState(result.length ? 'ready' : 'empty') } catch (e) { setError(e instanceof Error ? e.message : 'Could not load bookings'); setState('error') } }, [staffView, user?.role])
  useEffect(() => { void load() }, [load])
  async function cancel(id: string) { try { await api(`/appointments/${id}/cancel`, { method: 'PATCH' }); await load() } catch (e) { setError(e instanceof Error ? e.message : 'Could not cancel booking'); setState('error') } }
  return <main className="page"><p className="eyebrow">YOUR SCHEDULE</p><h1>Bookings</h1><p className="muted">Keep track of upcoming clinic visits.</p>{user?.role === 'CLINIC_STAFF' && <div className="tabs booking-tabs"><button className={!staffView ? 'selected' : ''} onClick={() => setStaffView(false)}>My bookings</button><button className={staffView ? 'selected' : ''} onClick={() => setStaffView(true)}>Clinic appointments</button></div>}<ApiState state={state} error={error}>{items.map(item => <article className="card booking-card" key={item._id}><div className="row"><div><p className="eyebrow">{item.slotSnapshot.serviceType}</p><h2>{item.slotSnapshot.clinicName}</h2></div><span className={`badge ${item.status.toLowerCase()}`}>{item.status}</span></div><p>{new Date(item.slotSnapshot.startsAt).toLocaleString()}</p>{item.notes && <p className="muted">Note: {item.notes}</p>}{!staffView && item.status === 'CONFIRMED' && <button className="subtle" onClick={() => cancel(item._id)}>Cancel booking</button>}</article>)}</ApiState></main>
}
