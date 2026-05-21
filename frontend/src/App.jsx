import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Leaves from './pages/Leaves'
import PaySlips from './pages/PaySlips'
import Reviews from './pages/Reviews'
import OnboardingPage from './pages/OnboardingPage'
import Profile from './pages/Profile'

export default function App() {
  const selectUser = (id) => {
    localStorage.setItem('rh_user_id', id)
    window.location.reload()
  }

  const currentUserId = localStorage.getItem('rh_user_id')

  if (!currentUserId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#070d1a] p-8">
        <div className="max-w-md w-full text-center">
          <div className="text-4xl font-bold mb-2">
            <span className="text-teal-400">&lt;</span>
            <span className="text-white">GestRH</span>
            <span className="text-teal-400">/&gt;</span>
          </div>
          <p className="text-slate-400 mb-8">Connectez-vous pour accéder à l'application RH</p>
          <div className="space-y-3">
            <button onClick={() => selectUser('665e1a1a1a1a1a1a1a1a0001')}
              className="w-full p-4 rounded-xl border border-slate-700 bg-slate-800/50 text-left hover:border-teal-500/30 hover:bg-slate-800 transition-all">
              <p className="font-semibold text-white">Sophie Laurent</p>
              <p className="text-sm text-slate-400">CTO (Admin)</p>
            </button>
            <button onClick={() => selectUser('665e1a1a1a1a1a1a1a1a0002')}
              className="w-full p-4 rounded-xl border border-slate-700 bg-slate-800/50 text-left hover:border-teal-500/30 hover:bg-slate-800 transition-all">
              <p className="font-semibold text-white">Lucas Moreau</p>
              <p className="text-sm text-slate-400">Développeur Fullstack</p>
            </button>
            <button onClick={() => selectUser('665e1a1a1a1a1a1a1a1a0003')}
              className="w-full p-4 rounded-xl border border-slate-700 bg-slate-800/50 text-left hover:border-teal-500/30 hover:bg-slate-800 transition-all">
              <p className="font-semibold text-white">Emma Petit</p>
              <p className="text-sm text-slate-400">Designer UX</p>
            </button>
            <button onClick={() => selectUser('665e1a1a1a1a1a1a1a1a0004')}
              className="w-full p-4 rounded-xl border border-slate-700 bg-slate-800/50 text-left hover:border-teal-500/30 hover:bg-slate-800 transition-all">
              <p className="font-semibold text-white">Thomas Bernard</p>
              <p className="text-sm text-slate-400">DevOps Engineer</p>
            </button>
          </div>
          <p className="text-xs text-slate-600 mt-8">
            L'ID utilisateur est stocké localement. Sélectionnez un profil pour continuer.
          </p>
        </div>
      </div>
    )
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
