import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { ClipboardCheck, Star, CheckCircle, Clock } from 'lucide-react'

const typeColors = {
  annual: 'text-teal-400 bg-teal-500/10 border-teal-500/30',
  quarterly: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
  probation: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
}
const typeLabels = { annual: 'Annuel', quarterly: 'Trimestriel', probation: 'Période d\'essai' }
const statusColors = {
  draft: 'text-slate-400 bg-slate-500/10 border-slate-500/30',
  submitted: 'text-teal-400 bg-teal-500/10 border-teal-500/30',
  acknowledged: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
}

export default function Reviews() {
  const [reviews, setReviews] = useState([])

  useEffect(() => { load() }, [])

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('reviews')
      .select('*, reviewer:profiles!reviews_reviewer_id_fkey(first_name, last_name)')
      .eq('employee_id', user.id)
      .order('created_at', { ascending: false })
    setReviews((data || []).map(r => ({
      id: r.id, type: r.type, period: r.period, rating: r.rating,
      goals: r.goals || [], achievements: r.achievements || [],
      improvements: r.improvements || [], overallComment: r.overall_comment,
      status: r.status, submittedAt: r.submitted_at, createdAt: r.created_at,
      reviewer: r.reviewer ? { id: r.reviewer_id, firstName: r.reviewer.first_name, lastName: r.reviewer.last_name } : null
    })))
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Entretiens annuels</h1>
        <p className="text-slate-400 mt-1">Suivez vos évaluations et objectifs</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-xl border border-teal-500/30 bg-gradient-to-br from-teal-500/20 to-teal-500/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-widest text-slate-400">Entretiens</span>
            <ClipboardCheck size={20} className="text-teal-400 opacity-70" />
          </div>
          <p className="text-2xl font-bold">{reviews.length}</p>
        </div>
        <div className="p-5 rounded-xl border border-sky-500/30 bg-gradient-to-br from-sky-500/20 to-sky-500/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-widest text-slate-400">Note moyenne</span>
            <Star size={20} className="text-sky-400 opacity-70" />
          </div>
          <p className="text-2xl font-bold">
            {reviews.length > 0
              ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1)
              : '-'}/5
          </p>
        </div>
        <div className="p-5 rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 to-emerald-500/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-widest text-slate-400">Objectifs atteints</span>
            <CheckCircle size={20} className="text-emerald-400 opacity-70" />
          </div>
          <p className="text-2xl font-bold">
            {reviews.reduce((s, r) => s + r.goals.filter(g => g.status === 'completed').length, 0)}/{reviews.reduce((s, r) => s + r.goals.length, 0)}
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div key={review.id} className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center">
                    <ClipboardCheck size={18} className="text-sky-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-white">{typeLabels[review.type]} — {review.period}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${typeColors[review.type]}`}>{typeLabels[review.type]}</span>
                    </div>
                    <p className="text-xs text-slate-400">Par {review.reviewer?.firstName} {review.reviewer?.lastName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {review.rating && (
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} className={i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'} />
                      ))}
                    </div>
                  )}
                  <span className={`text-xs px-3 py-1 rounded-full border ${statusColors[review.status]}`}>
                    {review.status === 'draft' ? 'Brouillon' : review.status === 'submitted' ? 'Soumis' : 'Accepté'}
                  </span>
                </div>
              </div>

              {review.overallComment && (
                <div className="mb-4 p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                  <p className="text-xs text-slate-400 mb-1">Commentaire général</p>
                  <p className="text-sm text-slate-300">{review.overallComment}</p>
                </div>
              )}

              {review.goals.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">Objectifs</p>
                  <div className="space-y-2">
                    {review.goals.map((goal, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                        <div>
                          <p className="text-sm text-white">{goal.title}</p>
                          <p className="text-xs text-slate-400">{goal.description}</p>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          goal.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : goal.status === 'in_progress' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                          : 'bg-slate-500/10 text-slate-400 border border-slate-500/30'
                        }`}>
                          {goal.status === 'completed' ? 'Fait' : goal.status === 'in_progress' ? 'En cours' : 'Pas commencé'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {review.achievements.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">Réalisations</p>
                  <div className="flex flex-wrap gap-2">
                    {review.achievements.map((a, i) => (
                      <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-12 text-slate-500">
            <ClipboardCheck size={48} className="mx-auto mb-4 opacity-30" />
            <p>Aucun entretien pour le moment</p>
          </div>
        )}
      </div>
    </div>
  )
}
