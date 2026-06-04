import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { FileText, Download, Euro, TrendingUp, TrendingDown } from 'lucide-react'

const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']

export default function PaySlips() {
  const [slips, setSlips] = useState([])

  useEffect(() => {
    load()
  }, [])

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase.from('pay_slips').select('*').eq('employee_id', user.id).order('year', { ascending: false }).order('month', { ascending: false })
    setSlips((data || []).map(s => ({
      id: s.id, month: s.month, year: s.year,
      grossSalary: Number(s.gross_salary), netSalary: Number(s.net_salary),
      bonuses: Number(s.bonuses), status: s.status, paidAt: s.paid_at,
      deductions: s.deductions
    })))
  }

  const totalNet = slips.reduce((s, p) => s + p.netSalary, 0)
  const totalGross = slips.reduce((s, p) => s + p.grossSalary, 0)
  const totalBonuses = slips.reduce((s, p) => s + p.bonuses, 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Fiches de paie</h1>
        <p className="text-slate-400 mt-1">Consultez l'historique de vos rémunérations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-xl border border-teal-500/30 bg-gradient-to-br from-teal-500/20 to-teal-500/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-widest text-slate-400">Total net perçu</span>
            <Euro size={20} className="text-teal-400 opacity-70" />
          </div>
          <p className="text-2xl font-bold">{totalNet.toLocaleString('fr-FR')} €</p>
        </div>
        <div className="p-5 rounded-xl border border-sky-500/30 bg-gradient-to-br from-sky-500/20 to-sky-500/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-widest text-slate-400">Salaire brut cumulé</span>
            <TrendingUp size={20} className="text-sky-400 opacity-70" />
          </div>
          <p className="text-2xl font-bold">{totalGross.toLocaleString('fr-FR')} €</p>
        </div>
        <div className="p-5 rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 to-emerald-500/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-widest text-slate-400">Primes cumulées</span>
            <TrendingDown size={20} className="text-emerald-400 opacity-70" />
          </div>
          <p className="text-2xl font-bold">{totalBonuses.toLocaleString('fr-FR')} €</p>
        </div>
      </div>

      <div className="space-y-3">
        {slips.length > 0 ? (
          slips.map((slip) => {
            const d = slip.deductions || {}
            const totalDeductions = Number(d.taxes || 0) + Number(d.social_security || d.socialSecurity || 0) + Number(d.retirement || 0) + Number(d.health_insurance || d.healthInsurance || 0)
            return (
              <div key={slip.id} className="p-6 rounded-2xl border border-slate-700/60 bg-slate-800/30 hover:border-teal-500/20 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center">
                      <FileText size={18} className="text-teal-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{monthNames[slip.month - 1]} {slip.year}</p>
                      <p className="text-xs text-slate-400">{slip.status === 'paid' ? 'Versé le ' + new Date(slip.paidAt).toLocaleDateString('fr-FR') : 'Brouillon'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold text-teal-400">{slip.netSalary.toLocaleString('fr-FR')} €</p>
                      <p className="text-xs text-slate-500">Net</p>
                    </div>
                    <button className="p-2 rounded-lg border border-slate-700 text-slate-400 hover:border-teal-400 hover:text-teal-400 transition-all">
                      <Download size={16} />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div className="p-2 rounded-lg bg-slate-800/50">
                    <p className="text-xs text-slate-500">Brut</p>
                    <p className="text-slate-300">{slip.grossSalary.toLocaleString('fr-FR')} €</p>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-800/50">
                    <p className="text-xs text-slate-500">Primes</p>
                    <p className="text-slate-300">{slip.bonuses.toLocaleString('fr-FR')} €</p>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-800/50">
                    <p className="text-xs text-slate-500">Déductions</p>
                    <p className="text-red-400">{totalDeductions.toLocaleString('fr-FR')} €</p>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-800/50">
                    <p className="text-xs text-slate-500">Net</p>
                    <p className="text-emerald-400 font-semibold">{slip.netSalary.toLocaleString('fr-FR')} €</p>
                  </div>
                </div>
              </div>
            )
          })
        ) : (
          <div className="text-center py-12 text-slate-500">
            <FileText size={48} className="mx-auto mb-4 opacity-30" />
            <p>Aucune fiche de paie disponible</p>
          </div>
        )}
      </div>
    </div>
  )
}
