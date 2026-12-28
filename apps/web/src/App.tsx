import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AuthPage } from './pages/AuthPage'
import { SlotsPage } from './pages/SlotsPage'
import { SlotDetailPage } from './pages/SlotDetailPage'
import { BookingsPage } from './pages/BookingsPage'
import './App.css'
function Shell() {
  const { user, logout } = useAuth()
  return <><header className="topbar"><Link to="/slots" className="brand"><span className="brand-mark">S</span> SlotCare</Link><nav><Link to="/slots">Slots</Link>{user && <Link to="/bookings">Bookings</Link>}{user ? <><span className="nav-user">{user.name}</span><button className="link-button" onClick={logout}>Sign out</button></> : <Link to="/login">Sign in</Link>}</nav></header><Routes><Route path="/" element={<Navigate to="/slots" replace />} /><Route path="/login" element={<AuthPage />} /><Route path="/slots" element={<SlotsPage />} /><Route path="/slots/:id" element={<SlotDetailPage />} /><Route path="/bookings" element={user ? <BookingsPage /> : <Navigate to="/login" replace />} /><Route path="*" element={<Navigate to="/slots" replace />} /></Routes><footer>SlotCare <span>Simple scheduling for better care.</span></footer></>
}
export default function App() { return <AuthProvider><BrowserRouter><Shell /></BrowserRouter></AuthProvider> }
