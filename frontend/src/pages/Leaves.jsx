import { useState } from 'react'
import { useQuery, useMutation, gql } from '@apollo/client'
import { GET_MY_LEAVES, GET_PENDING_LEAVES, GET_ME } from '../graphql/queries'
import { CREATE_LEAVE, APPROVE_LEAVE, REJECT_LEAVE } from '../graphql/mutations'
import { Plus, Check, X, Clock, CheckCircle, XCircle } from 'lucide-react'

const DASHBOARD_LEAVES = gql`query LeavesCount { dashboardStats { pendingLeaves } }`

const typeLabels = { paid: 'Payés', sick: 'Maladie', personal: 'Personnels' }
const typeColors = {
  paid: 'text-teal-400 bg-teal-500/10 border-teal-500/30',
  sick: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
  personal: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
}
const statusIcons = { pending: Clock, approved: CheckCircle, rejected: XCircle }
const statusColors = {
  pending: 'text-orange-400 bg-orange-500/10 border-orange-500/30',
  approved: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  rejected: 'text-red-400 bg-red-500/10 border-red-500/30',
}

export default function Leaves() {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ type: 'paid', startDate: '', endDate: '', reason: '' })

  const { data: myLeaves } = useQuery(GET_MY_LEAVES)
  const { data: pending } = useQuery(GET_PENDING_LEAVES)
  const { data: me } = useQuery(GET_ME)
  const [createLeave] = useMutation(CREATE_LEAVE, { refetchQueries: [GET_MY_LEAVES, GET_PENDING_LEAVES, DASHBOARD_LEAVES] })
  const [approve] = useMutation(APPROVE_LEAVE, { refetchQueries: [GET_MY_LEAVES, GET_PENDING_LEAVES, DASHBOARD_LEAVES] })
  const [reject] = useMutation(REJECT_LEAVE, { refetchQueries: [GET_MY_LEAVES, GET_PENDING_LEAVES, DASHBOARD_LEAVES] })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.startDate || !form.endDate) return
    try {
      await createLeave({ variables: { input: form } })
      setForm({ type: 'paid', startDate: '', endDate: '', reason: '' })
      setShowForm(false)
    } catch (err) { console.error(err) }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Congés</h1>
          <p className="text-slate-400 mt-1">Gérez vos demandes de congés</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-sky-500 text-white font-semibold hover:opacity-90 transition-opacity">
          <Plus size={18} /> Nouvelle demande
        </button>
      </div>

      {me?.me && (
        <div className="grid grid-cols-3 gap-4">
          {['paid', 'sick', 'personal'].map((t) => (
            <div key={t} className={`p-4 rounded-xl border ${typeColors[t]} text-center`}>
              <p className="text-2xl font-bold">{me.me.leaveBalance[t]}</p>
              <p className="text-xs mt-1">{typeLabels[t]} restants</p>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 rounded-2xl border border-teal-500/30 bg-gradient-to-br from-teal-500/5 to-sky-500/5">
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500">
                <option value="paid">Congés payés</option>
                <option value="sick">Maladie</option>
                <option value="personal">Personnel</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Date de début</label>
              <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500" required />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Date de fin</label>
              <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500" required />
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full px-4 py-2.5 rounded-lg bg-teal-500 text-white font-semibold hover:bg-teal-400 transition-colors">
                Envoyer
              </button>
            </div>
          </div>
          <div className="mt-3">
            <label className="block text-xs text-slate-400 mb-1.5">Motif (optionnel)</label>
            <input type="text" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Raison de la demande..."
              className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500" />
          </div>
        </form>
      )}

      {pending?.pendingLeaves?.length > 0 && (
        <div className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4">Demandes en attente ({pending.pendingLeaves.length})</h2>
          <div className="space-y-3">
            {pending.pendingLeaves.map((leave) => (
              <div key={leave.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
                <div>
                  <p className="font-medium text-white">{leave.employee.fullName}</p>
                  <p className="text-xs text-slate-400">{leave.employee.position}</p>
                  <p className="text-sm text-slate-300 mt-1">{typeLabels[leave.type]} — {new Date(leave.startDate).toLocaleDateString('fr-FR')} au {new Date(leave.endDate).toLocaleDateString('fr-FR')}</p>
                  {leave.reason && <p className="text-xs text-slate-500 mt-0.5">Motif : {leave.reason}</p>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => approve({ variables: { id: leave.id } })}
                    className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20">
                    <Check size={16} />
                  </button>
                  <button onClick={() => reject({ variables: { id: leave.id } })}
                    className="p-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20">
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4">Mes demandes</h2>
        <div className="space-y-3">
          {myLeaves?.myLeaves?.length > 0 ? (
            myLeaves.myLeaves.map((leave) => {
              const StatusIcon = statusIcons[leave.status]
              return (
                <div key={leave.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${typeColors[leave.type]}`}>{typeLabels[leave.type]}</span>
                    </div>
                    <p className="text-sm text-slate-300">{new Date(leave.startDate).toLocaleDateString('fr-FR')} — {new Date(leave.endDate).toLocaleDateString('fr-FR')}</p>
                    {leave.reason && <p className="text-xs text-slate-500 mt-0.5">{leave.reason}</p>}
                  </div>
                  <span className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border ${statusColors[leave.status]}`}>
                    <StatusIcon size={12} />
                    {leave.status === 'pending' ? 'En attente' : leave.status === 'approved' ? 'Approuvé' : 'Refusé'}
                  </span>
                </div>
              )
            })
          ) : (
            <p className="text-sm text-slate-500">Aucune demande pour le moment</p>
          )}
        </div>
      </div>
    </div>
  )
}
