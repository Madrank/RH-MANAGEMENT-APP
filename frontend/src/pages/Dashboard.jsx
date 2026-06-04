import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import StatCard from '../components/StatCard'
import BadgeItem from '../components/Badge'
import { Users, CalendarClock, ClipboardCheck, Rocket, Euro, Star } from 'lucide-react'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [pendingLeaves, setPendingLeaves] = useState([])
  const [me, setMe] = useState(null)
  const [badges, setBadges] = useState([])

  useEffect(() => {
    load()
    const sub = supabase.channel('dash').on('postgres_changes', { event: '*', schema: 'public', table: 'leaves' }, load).subscribe()
    return () => sub.unsubscribe()
  }, [])

  async function getUserId() {
    const { data: { user } } = await supabase.auth.getUser()
    return user?.id
  }

  async function load() {
    const userId = await getUserId()
    if (!userId) return

    const { data: profile } = await supabase.from('profiles').select('*, manager:profiles!profiles_manager_id_fkey(first_name, last_name)').eq('id', userId).single()
    if (profile) {
      const { data: lb } = await supabase.from('leave_balances').select('*').eq('employee_id', userId).single()
      const { data: ub } = await supabase.from('user_badges').select('badge_id').eq('user_id', userId)
      const { data: ab } = await supabase.from('badges').select('*')
      const bid = ub?.map(b => b.badge_id) || []
      setMe({
        ...profile,
        fullName: `${profile.first_name} ${profile.last_name}`,
        leaveBalance: lb || { paid: 0, sick: 0, personal: 0 },
        manager: profile.manager ? { firstName: profile.manager.first_name, lastName: profile.manager.last_name } : null,
        googleCalendarConnected: profile.google_cal
      })
      setBadges(ab?.filter(b => bid.includes(b.id)) || [])
    }

    const { data: leaves } = await supabase.from('leaves').select('id, type, start_date, end_date, status, employee_id, profiles!leaves_employee_id_fkey(first_name, last_name, position)').eq('status', 'pending')
    const { count: totalEmployees } = await supabase.from('profiles').select('*', { count: 'exact', head: true })
    const { count: pendingCount } = await supabase.from('leaves').select('*', { count: 'exact', head: true }).eq('status', 'pending')
    const { count: activeOnboardings } = await supabase.from('onboardings').select('*', { count: 'exact', head: true }).eq('completed', false)
    const { data: reviews } = await supabase.from('reviews').select('rating').eq('status', 'submitted')
    const { data: payslips } = await supabase.from('pay_slips').select('net_salary')

    const avgRating = reviews?.length ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length) : 0
    const monthlyPayroll = payslips?.reduce((a, p) => a + Number(p.net_salary), 0) || 0

    setStats({ totalEmployees, pendingLeaves: pendingCount, upcomingReviews: reviews?.length || 0, activeOnboardings, monthlyPayroll, averageRating: avgRating })
    setPendingLeaves((leaves || []).map(l => ({
      id: l.id, type: l.type, startDate: l.start_date, endDate: l.end_date, status: l.status,
      employee: { fullName: `${l.profiles?.first_name || ''} ${l.profiles?.last_name || ''}`, position: l.profiles?.position }
    })))
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">
          Bonjour, <span className="bg-gradient-to-r from-teal-400 to-sky-400 bg-clip-text text-transparent">{me?.first_name || 'Utilisateur'}</span>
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
            {pendingLeaves.length > 0 ? (
              pendingLeaves.slice(0, 4).map((leave) => (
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

      {me?.leaveBalance && (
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
