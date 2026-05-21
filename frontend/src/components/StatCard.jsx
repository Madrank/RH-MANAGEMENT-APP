export default function StatCard({ icon: Icon, label, value, color = 'teal' }) {
  const colors = {
    teal: 'from-teal-500/20 to-teal-500/5 border-teal-500/30 text-teal-400',
    sky: 'from-sky-500/20 to-sky-500/5 border-sky-500/30 text-sky-400',
    emerald: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/30 text-emerald-400',
    purple: 'from-purple-500/20 to-purple-500/5 border-purple-500/30 text-purple-400',
    orange: 'from-orange-500/20 to-orange-500/5 border-orange-500/30 text-orange-400',
  }

  return (
    <div className={`p-5 rounded-xl border bg-gradient-to-br ${colors[color] || colors.teal}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-widest text-slate-400">{label}</span>
        <Icon size={20} className="opacity-70" />
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  )
}
