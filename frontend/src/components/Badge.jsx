import { Award, Star, Users, Cake, Medal, Zap } from 'lucide-react'

const iconMap = {
  award: Award, star: Star, users: Users, cake: Cake, certificate: Medal,
}

export default function BadgeItem({ badge, size = 'sm' }) {
  const Icon = iconMap[badge.icon] || Zap
  const sizes = { sm: 'w-10 h-10', md: 'w-14 h-14' }

  return (
    <div className="flex flex-col items-center gap-1 group cursor-default">
      <div className={`${sizes[size]} rounded-full bg-gradient-to-br from-teal-500/20 to-sky-500/10 border border-teal-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-200`}>
        <Icon size={size === 'sm' ? 18 : 24} className="text-teal-400" />
      </div>
      <span className="text-xs text-slate-400 text-center leading-tight">{badge.name}</span>
    </div>
  )
}
