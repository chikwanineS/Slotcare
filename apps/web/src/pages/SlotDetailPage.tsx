import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { ApiState } from '../components/ApiState'
type Slot = { _id: string; clinicName: string; serviceType: string; startsAt: string; status: string }
export function SlotDetailPage() {
  const { id } = useParams(), { token } = useAuth(), [slot, setSlot] = useState<Slot | null>(null), [state, setState] = useState<'loading' | 'empty' | 'error' | 'ready'>('loading'), [error, setError] = useState(''), [notes, setNotes] = useState(''), [message, setMessage] = useState('')
  useEffect(() => { api<Slot>(`/slots/${id}`).then(value => { setSlot(value); setState('ready') }).catch(e => { setError(e instanceof Error ? e.message : 'Could not load slot'); setState('error') }) }, [id])
  async function book() { setMessage(''); try { await api('/appointments', { method: 'POST', body: JSON.stringify({ slotId: id, ...(notes ? { notes } : {}) }) }); setMessage('Your slot is booked.'); setSlot(current => current ? { ...current, status: 'BOOKED' } : current) } catch (e) { setMessage(e instanceof Error ? e.message : 'Booking failed') } }
  return <main className="narrow"><Link to="/slots" className="text-link">← All slots</Link><ApiState state={state} error={error}>{slot && <article className="card detail-card"><p className="eyebrow">SLOT DETAILS</p><h1>{slot.clinicName}</h1><p className="lead">{slot.serviceType}</p><p>{new Date(slot.startsAt).toLocaleString()}</p><p><span className={`badge ${slot.status.toLowerCase()}`}>{slot.status}</span></p>{token && slot.status === 'OPEN' && <><label>Notes (optional)<textarea maxLength={300} rows={4} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Anything the clinic should know?" /><small>{notes.length}/300</small></label><button className="primary full" onClick={book}>Book slot</button></>}{!token && <p className="muted">Please <Link to="/login">sign in</Link> to book this slot.</p>}<p className="error">{message}</p></article>}</ApiState></main>
}
