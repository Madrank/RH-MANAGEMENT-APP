import { useQuery } from '@apollo/client'
import { GET_DASHBOARD, GET_ME } from '../graphql/queries'
import StatCard from '../components/StatCard'
import BadgeItem from '../components/Badge'
import { Users, CalendarClock, ClipboardCheck, Rocket, Euro, Star } from 'lucide-react'

export default function Dashboard() {
  const { data: dashData } = useQuery(GET_DASHBOARD)
  const { data: userData } = useQuery(GET_ME)

  const stats = dashData?.dashboardStats
  const me = userData?.me
  const badges = userData?.badges || []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">
          Bonjour, <span className="bg-gradient-to-r from-teal-400 to-sky-400 bg-clip-text text-transparent">{me?.firstName || 'Utilisateur'}</span>
        </h1>
        <p className="text-slate-400 mt-1">{me?.position} — {me?.department}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <StatCard icon={Users} label="Employés" value={stats?.totalEmployees || '-'} color="teal" />
        <StatCard icon={CalendarClock} label="Congés en attente" value={stats?.pendingLeaves || '-'} color="orange" />
        <StatCard icon={ClipboardCheck} label="Entretiens à faire" value={stats?.upcomingReviews || '-'} color="sky" />
        <StatCard icon={Rocket} label="Onboardings actifs" value={stats?.activeOnboardings || '-'} color="purple" />
        <StatCard icon={Euro} label="Masse salariale" value={`${(stats?.monthlyPayroll || 0).toLocaleString('fr-FR')} €`} color="emerald" />
        <StatCard icon={Star} label="Note moyenne" value={`${stats?.averageRating || '-'}/5`} color="sky" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4">Congés en attente</h2>
          <div className="space-y-3">
            {dashData?.pendingLeaves?.length > 0 ? (
              dashData.pendingLeaves.slice(0, 4).map((leave) => (
                <div key={leave.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                  <div>
                    <p className="text-sm font-medium text-white">{leave.employee.fullName}</p>
                    <p className="text-xs text-slate-400">{leave.type === 'paid' ? 'Congés payés' : leave.type === 'sick' ? 'Maladie' : 'Personnel'} — {new Date(leave.startDate).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400">En attente</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">Aucun congé en attente</p>
            )}
          </div>
        </div>

        <div className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4">Mes Badges</h2>
          <div className="flex flex-wrap gap-4">
            {badges.length > 0 ? (
              badges.map((b) => <BadgeItem key={b.id} badge={b} />)
            ) : (
              <div className="flex flex-col items-center gap-2 w-full py-4">
                <Star size={32} className="text-slate-600" />
                <p className="text-sm text-slate-500">Pas encore de badges</p>
                <p className="text-xs text-slate-600">Participez aux missions onboarding pour en gagner !</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {me && (
        <div className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4">Solde de congés</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
              <p className="text-2xl font-bold text-teal-400">{me.leaveBalance.paid}</p>
              <p className="text-xs text-slate-400 mt-1">Payés</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
              <p className="text-2xl font-bold text-sky-400">{me.leaveBalance.sick}</p>
              <p className="text-xs text-slate-400 mt-1">Maladie</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
              <p className="text-2xl font-bold text-purple-400">{me.leaveBalance.personal}</p>
              <p className="text-xs text-slate-400 mt-1">Personnels</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
