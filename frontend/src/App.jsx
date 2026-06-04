import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Leaves from './pages/Leaves'
import PaySlips from './pages/PaySlips'
import Reviews from './pages/Reviews'
import OnboardingPage from './pages/OnboardingPage'
import Profile from './pages/Profile'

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

    return () => subscription?.unsubscribe()
  }, [])

  const login = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return error.message
    return null
  }

  if (loading) return null

  if (!session) {
    return <LoginPage onLogin={login} />
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/conges" element={<Leaves />} />
        <Route path="/paie" element={<PaySlips />} />
        <Route path="/entretiens" element={<Reviews />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/profil" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    const err = await onLogin(email, password)
    if (err) setError(err)
    setSubmitting(false)
  }

  const quickLogin = async (e, p) => {
    setSubmitting(true)
    setError('')
    setEmail(e)
    setPassword(p)
    const err = await onLogin(e, p)
    if (err) setError(err)
    setSubmitting(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#070d1a] p-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="text-4xl font-bold mb-2">
            <span className="text-teal-400">&lt;</span>
            <span className="text-white">GestRH</span>
            <span className="text-teal-400">/&gt;</span>
          </div>
          <p className="text-slate-400">Connectez-vous pour accéder à l'application RH</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-teal-500"
              placeholder="sophie.laurent@company.com" required />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Mot de passe</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-teal-500"
              placeholder="password123" required />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button type="submit" disabled={submitting}
            className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-sky-500 text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-50">
            {submitting ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-700" /></div>
          <div className="relative flex justify-center text-xs"><span className="bg-[#070d1a] px-2 text-slate-500">Connexion rapide</span></div>
        </div>

        <div className="space-y-2">
          {[
            { email: 'sophie.laurent@company.com', name: 'Sophie Laurent', role: 'CTO (Admin)' },
            { email: 'lucas.moreau@company.com', name: 'Lucas Moreau', role: 'Développeur Fullstack' },
            { email: 'emma.petit@company.com', name: 'Emma Petit', role: 'Designer UX' },
            { email: 'thomas.bernard@company.com', name: 'Thomas Bernard', role: 'DevOps Engineer' },
          ].map(u => (
            <button key={u.email} onClick={() => quickLogin(u.email, 'password123')}
              className="w-full p-3 rounded-xl border border-slate-700 bg-slate-800/50 text-left hover:border-teal-500/30 hover:bg-slate-800 transition-all">
              <p className="font-semibold text-white text-sm">{u.name}</p>
              <p className="text-xs text-slate-400">{u.role}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
