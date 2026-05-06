import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './supabaseClient'
import AuthPage from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Contacts from './pages/Contacts'
import Profile from './pages/Profile'
import Navbar from './components/Navbar'
import './index.css'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (loading) return (
    <div className="loading-page">
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  )

  if (!session) return <AuthPage />

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Navbar session={session} />
        <Routes>
          <Route path="/" element={<Dashboard session={session} />} />
          <Route path="/contacts" element={<Contacts session={session} />} />
          <Route path="/profile" element={<Profile session={session} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
