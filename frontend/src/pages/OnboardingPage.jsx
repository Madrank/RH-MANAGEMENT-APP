import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Rocket, CheckCircle, Circle, Gift, User } from 'lucide-react'

const categoryIcons = { it: '🖥️', admin: '📋', hr: '👤', team: '👥' }

export default function OnboardingPage() {
  const [onboarding, setOnboarding] = useState(null)
  const [points, setPoints] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [])

  async function getUserId() {
    const { data: { user } } = await supabase.auth.getUser()
    return user?.id
  }

  async function load() {
    const userId = await getUserId()
    if (!userId) { setLoading(false); return }

    const { data: p } = await supabase.from('profiles').select('points').eq('id', userId).single()
    setPoints(p?.points || 0)

    const { data: ob } = await supabase
      .from('onboardings')
      .select('*, buddy:profiles!onboardings_buddy_id_fkey(first_name, last_name)')
      .eq('employee_id', userId)
      .maybeSingle()

    if (ob) {
      setOnboarding({
        id: ob.id, startDate: ob.start_date, progress: ob.progress, completed: ob.completed,
        buddy: ob.buddy ? { firstName: ob.buddy.first_name, lastName: ob.buddy.last_name } : null,
        tasks: (ob.tasks || []).map(t => ({
          title: t.title, description: t.description, category: t.category,
          points: t.points, completed: t.completed, completedAt: t.completedAt
        }))
      })
    }
    setLoading(false)
  }

  async function handleCompleteTask(taskTitle) {
    const userId = await getUserId()
    if (!userId || !onboarding) return

    const tasks = onboarding.tasks.map(t =>
      t.title === taskTitle ? { ...t, completed: true, completedAt: new Date().toISOString() } : t
    )
    const completedCount = tasks.filter(t => t.completed).length
    const progress = Math.round((completedCount / tasks.length) * 100)

    await supabase.from('onboardings').update({ tasks, progress }).eq('employee_id', userId)
    await supabase.from('profiles').update({ points: points + 10 }).eq('id', userId)

    load()
  }

  if (loading) return <p className="text-slate-400">Chargement...</p>

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Onboarding</h1>
        <p className="text-slate-400 mt-1">Bienvenue dans l'équipe ! Suivez votre parcours d'intégration</p>
      </div>

      {!onboarding ? (
        <div className="text-center py-16">
          <Rocket size={64} className="mx-auto mb-4 text-slate-600" />
          <p className="text-slate-400">Aucun onboarding en cours</p>
          <p className="text-sm text-slate-500 mt-1">Contactez les RH pour initier votre parcours</p>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-3 gap-5">
            <div className="p-5 rounded-xl border border-teal-500/30 bg-gradient-to-br from-teal-500/20 to-teal-500/5 col-span-2">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Rocket size={20} className="text-teal-400" />
                  <span className="text-sm font-semibold text-white">Progression</span>
                </div>
                <span className="text-2xl font-bold text-teal-400">{onboarding.progress}%</span>
              </div>
              <div className="w-full h-3 bg-slate-700/60 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-teal-500 to-sky-500 rounded-full transition-all duration-500"
                  style={{ width: `${onboarding.progress}%` }} />
              </div>
              {onboarding.completed && (
                <div className="mt-3 flex items-center gap-2 text-emerald-400">
                  <CheckCircle size={16} />
                  <span className="text-sm font-medium">Onboarding terminé ! Félicitations !</span>
                </div>
              )}
            </div>

            <div className="p-5 rounded-xl border border-sky-500/30 bg-gradient-to-br from-sky-500/20 to-sky-500/5">
              <div className="flex items-center gap-2 mb-2">
                <User size={18} className="text-sky-400" />
                <span className="text-sm font-semibold text-white">Buddy</span>
              </div>
              {onboarding.buddy ? (
                <>
                  <p className="text-lg font-bold text-sky-400">{onboarding.buddy.firstName} {onboarding.buddy.lastName}</p>
                  <p className="text-xs text-slate-400">Votre référent</p>
                </>
              ) : (
                <p className="text-sm text-slate-400">Non assigné</p>
              )}
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4">Tâches ({onboarding.tasks.filter(t => t.completed).length}/{onboarding.tasks.length})</h2>
            <div className="space-y-3">
              {onboarding.tasks.map((task) => (
                <div key={task.title}
                  className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                    task.completed
                      ? 'bg-emerald-500/5 border-emerald-500/20'
                      : 'bg-slate-800/50 border-slate-700/50 hover:border-teal-500/30'
                  }`}>
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{categoryIcons[task.category] || '📌'}</span>
                    <div>
                      <p className={`text-sm font-medium ${task.completed ? 'text-emerald-400 line-through' : 'text-white'}`}>
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-400">{task.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-xs text-slate-500">
                      <Gift size={12} /> +{task.points} pts
                    </span>
                    {task.completed ? (
                      <CheckCircle size={20} className="text-emerald-400" />
                    ) : (
                      <button onClick={() => handleCompleteTask(task.title)}
                        className="p-1.5 rounded-lg border border-slate-600 text-slate-400 hover:border-teal-400 hover:text-teal-400 transition-all">
                        <Circle size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {points > 0 && (
            <div className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30 text-center">
              <Gift size={32} className="mx-auto mb-2 text-teal-400" />
              <p className="text-lg font-semibold text-white">{points} points accumulés</p>
              <p className="text-sm text-slate-400">Continuez à compléter des tâches pour gagner plus de points et débloquer des badges !</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
