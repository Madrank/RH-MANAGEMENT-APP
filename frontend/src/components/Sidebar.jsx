import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, CalendarDays, FileText, ClipboardCheck,
  Rocket, UserCircle, Settings,
} from 'lucide-react'

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/conges', icon: CalendarDays, label: 'Congés' },
  { to: '/paie', icon: FileText, label: 'Fiches de paie' },
  { to: '/entretiens', icon: ClipboardCheck, label: 'Entretiens' },
  { to: '/onboarding', icon: Rocket, label: 'Onboarding' },
  { to: '/profil', icon: UserCircle, label: 'Profil' },
]

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-800/40 border-r border-slate-700/50 z-40">
      <div className="p-6 border-b border-slate-700/50">
        <NavLink to="/" className="text-lg font-bold tracking-tight">
          <span className="text-teal-400">&lt;</span>
          <span className="text-white">GestRH</span>
          <span className="text-teal-400">/&gt;</span>
        </NavLink>
        <p className="text-xs text-slate-500 mt-1">App de Gestion RH</p>
      </div>

      <nav className="p-4 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/30 border border-transparent'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="absolute bottom-6 left-4 right-4 p-4 rounded-xl bg-gradient-to-br from-teal-500/10 to-sky-500/5 border border-teal-500/20">
        <Settings size={16} className="text-teal-400 mb-2" />
        <p className="text-xs text-slate-400 leading-snug">
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>
    </aside>
  )
}
