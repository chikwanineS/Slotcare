import { BrowserRouter, Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AuthPage } from './pages/AuthPage'
import { SlotsPage } from './pages/SlotsPage'
import { SlotDetailPage } from './pages/SlotDetailPage'
import { BookingsPage } from './pages/BookingsPage'
import './App.css'
function Shell() {
  const { user, logout } = useAuth()
  return <><header className="topbar"><div className="nav-inner"><Link to="/slots" className="brand"><span className="brand-mark">S</span><span>SlotCare</span><span className="sdg-pill">SDG 3.8</span></Link><nav><NavLink to="/slots">Slots</NavLink>{user && <NavLink to="/bookings">My Bookings</NavLink>}{user ? <><span className="user-chip"><span className="role-badge">{user.role}</span><span className="nav-user">{user.name}</span></span><button className="link-button" onClick={logout}>Sign out</button></> : <NavLink to="/login">Login / Register</NavLink>}</nav></div></header><div className="notice"><span aria-hidden="true">ⓘ</span> Demo uses invented data only. SlotCare does not provide medical diagnosis or treatment.</div><Routes><Route path="/" element={<Navigate to="/slots" replace />} /><Route path="/login" element={<AuthPage />} /><Route path="/slots" element={<SlotsPage />} /><Route path="/slots/:id" element={<SlotDetailPage />} /><Route path="/bookings" element={user ? <BookingsPage /> : <Navigate to="/login" replace />} /><Route path="*" element={<Navigate to="/slots" replace />} /></Routes><footer><strong>SlotCare</strong><span>Simple scheduling for better care.</span></footer></>
}
export default function App() { return <AuthProvider><BrowserRouter><Shell /></BrowserRouter></AuthProvider> }
