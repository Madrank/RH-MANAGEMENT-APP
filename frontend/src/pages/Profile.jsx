import { useQuery, useMutation } from '@apollo/client'
import { GET_ME } from '../graphql/queries'
import { UPDATE_PROFILE } from '../graphql/mutations'
import BadgeItem from '../components/Badge'
import { UserCircle, Mail, Briefcase, Calendar, MapPin, Award, Slack, CalendarDays, LogOut } from 'lucide-react'

export default function Profile() {
  const { data, loading } = useQuery(GET_ME)
  const [updateProfile] = useMutation(UPDATE_PROFILE, { refetchQueries: [GET_ME] })

  const me = data?.me
  const badges = data?.badges || []

  const handleDisconnect = () => {
    localStorage.removeItem('rh_user_id')
    window.location.reload()
  }

  if (loading) return <p className="text-slate-400">Chargement...</p>

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Profil</h1>
        <button onClick={handleDisconnect}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all text-sm">
          <LogOut size={16} /> Déconnexion
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30 text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-500 to-sky-500 flex items-center justify-center mx-auto mb-4">
            <UserCircle size={40} className="text-white" />
          </div>
          <h2 className="text-xl font-bold text-white">{me?.fullName}</h2>
          <p className="text-sm text-teal-400">{me?.position}</p>
          <p className="text-xs text-slate-400 mt-1">{me?.department}</p>
          <div className="mt-4 flex justify-center gap-2">
            {badges.slice(0, 3).map((b) => (
              <BadgeItem key={b.id} badge={b} />
            ))}
          </div>
        </div>

        <div className="md:col-span-2 p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4">Informations</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
              <Mail size={16} className="text-slate-500" />
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="text-sm text-white">{me?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
              <Briefcase size={16} className="text-slate-500" />
              <div>
                <p className="text-xs text-slate-500">Poste</p>
                <p className="text-sm text-white">{me?.position}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
              <Calendar size={16} className="text-slate-500" />
              <div>
                <p className="text-xs text-slate-500">Date d'embauche</p>
                <p className="text-sm text-white">{me?.hireDate ? new Date(me.hireDate).toLocaleDateString('fr-FR') : '-'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
              <MapPin size={16} className="text-slate-500" />
              <div>
                <p className="text-xs text-slate-500">Rôle</p>
                <p className="text-sm text-white capitalize">{me?.role}</p>
              </div>
            </div>
          </div>

          {me?.manager && (
            <div className="mt-4 p-3 rounded-lg bg-slate-800/50 flex items-center gap-3">
              <UserCircle size={16} className="text-slate-500" />
              <div>
                <p className="text-xs text-slate-500">Manager</p>
                <p className="text-sm text-white">{me.manager.firstName} {me.manager.lastName}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4">Solde de congés</h3>
          <div className="space-y-3">
            {[
              { label: 'Payés', value: me?.leaveBalance?.paid, color: 'text-teal-400' },
              { label: 'Maladie', value: me?.leaveBalance?.sick, color: 'text-sky-400' },
              { label: 'Personnels', value: me?.leaveBalance?.personal, color: 'text-purple-400' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50">
                <span className="text-sm text-slate-300">{item.label}</span>
                <span className={`text-lg font-bold ${item.color}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4">Points & Badges</h3>
          <div className="text-center mb-4">
            <p className="text-3xl font-bold text-teal-400">{me?.points || 0}</p>
            <p className="text-xs text-slate-400">points</p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {badges.length > 0 ? (
              badges.map((b) => <BadgeItem key={b.id} badge={b} />)
            ) : (
              <p className="text-xs text-slate-500">Aucun badge pour le moment</p>
            )}
          </div>
        </div>

        <div className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4">Intégrations</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50">
              <div className="flex items-center gap-3">
                <Slack size={16} className="text-slate-400" />
                <div>
                  <p className="text-sm text-white">Slack</p>
                  <p className="text-xs text-slate-500">{me?.slackId || 'Non connecté'}</p>
                </div>
              </div>
              {me?.slackId ? (
                <span className="text-xs text-emerald-400">✅ Connecté</span>
              ) : (
                <button className="text-xs px-3 py-1 rounded-lg bg-teal-500/10 border border-teal-500/30 text-teal-400 hover:bg-teal-500/20 transition-all">
                  Connecter
                </button>
              )}
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50">
              <div className="flex items-center gap-3">
                <CalendarDays size={16} className="text-slate-400" />
                <div>
                  <p className="text-sm text-white">Google Calendar</p>
                  <p className="text-xs text-slate-500">Synchronisation des événements</p>
                </div>
              </div>
              {me?.googleCalendarConnected ? (
                <span className="text-xs text-emerald-400">✅ Connecté</span>
              ) : (
                <button className="text-xs px-3 py-1 rounded-lg bg-teal-500/10 border border-teal-500/30 text-teal-400 hover:bg-teal-500/20 transition-all">
                  Connecter
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4">Tous les badges disponibles</h3>
        <div className="flex flex-wrap gap-4">
          {badges.map((b) => (
            <BadgeItem key={b.id} badge={b} size="md" />
          ))}
        </div>
        <div className="mt-4 grid md:grid-cols-2 gap-3">
          {badges.map((b) => (
            <div key={b.id} className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white">{b.name}</p>
                <span className="text-xs text-teal-400">+{b.points} pts</span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{b.description}</p>
              <p className="text-xs text-slate-500 mt-0.5">Critère : {b.criteria}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
